import { NextRequest, NextResponse } from 'next/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const allJobs: Array<{ company_name: string; title: string; url: string }> = [];

    try {
      const remotiveRes = await fetch('https://remotive.com/api/remote-jobs?limit=15', { cache: 'no-store' });
      if (remotiveRes.ok) {
        const rJson = await remotiveRes.json();
        for (const j of Array.isArray(rJson?.jobs) ? rJson.jobs : []) {
          if (j?.url && j?.title) {
            allJobs.push({ company_name: String(j.company_name || 'Company'), title: String(j.title), url: String(j.url) });
          }
        }
      }
    } catch { /* non-fatal */ }

    try {
      const rokRes = await fetch('https://remoteok.com/api', { headers: { 'User-Agent': 'RayidaTech-Digest/1.0' }, cache: 'no-store' });
      if (rokRes.ok) {
        const rokJson = await rokRes.json();
        for (const j of Array.isArray(rokJson) ? rokJson.slice(1, 15) : []) {
          if (j?.url && j?.position) {
            allJobs.push({ company_name: String(j.company || 'Company'), title: String(j.position), url: String(j.url) });
          }
        }
      }
    } catch { /* non-fatal */ }

    try {
      const arbRes = await fetch('https://www.arbeitnow.com/api/job-board-api', { cache: 'no-store' });
      if (arbRes.ok) {
        const arbJson = await arbRes.json();
        for (const j of Array.isArray(arbJson?.data) ? arbJson.data.slice(0, 15) : []) {
          if (j?.url && j?.title) {
            allJobs.push({ company_name: String(j.company_name || 'Company'), title: String(j.title), url: String(j.url) });
          }
        }
      }
    } catch { /* non-fatal */ }

    // Filter out jobs already notified in previous digests
    const serviceUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabase =
      serviceUrl && serviceKey ? createAdminClient(serviceUrl, serviceKey) : null;

    let seenUrls = new Set<string>();
    if (supabase) {
      const { data: existingCampaigns } = await supabase
        .from('email_campaigns')
        .select('body')
        .ilike('name', 'Auto-Digest:%')
        .order('created_at', { ascending: false })
        .limit(30);

      for (const c of existingCampaigns || []) {
        const matches = String(c.body || '').match(/https?:\/\/[^\s)]+/g) || [];
        for (const u of matches) seenUrls.add(u);
      }
    }

    const jobs = allJobs
      .filter((j: Record<string, string>) => j?.url && !seenUrls.has(j.url))
      .slice(0, 5);

    if (jobs.length === 0) {
      return NextResponse.json({
        ok: true,
        found: 0,
        skippedDuplicates: true,
        notified: false,
      });
    }

    // 2. Create a Draft Campaign for review (embedding job URLs for deduplication)
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rayidatech.org';
    let reviewUrl = `${siteUrl}/admin/outreach/campaigns`;

    if (supabase) {
      const jobUrlsText = jobs.map((j: Record<string, string>) => j.url).join('\n');
      const { data: camp } = await supabase
        .from('email_campaigns')
        .insert({
          name: `Auto-Digest: ${jobs.length} Remote Roles — ${new Date().toLocaleTimeString()}`,
          subject: 'Product & Engineering Support for {{business_name}}',
          body: `Hello {{contact_name}},\n\nI noticed {{business_name}} is currently hiring and wanted to share how Rayida Tech (${siteUrl}) can help accelerate your product and engineering roadmap.\n\nWould you be open to a quick 5-minute chat this week?\n\nBest regards,\nRaymond Gaius\n\n---\nDiscovered Roles:\n${jobUrlsText}`,
          status: 'draft',
          provider: 'resend',
          total_recipients: jobs.length,
        })
        .select('id')
        .single();

      if (camp?.id) {
        reviewUrl = `${siteUrl}/admin/outreach/campaigns/${camp.id}`;
      }
    }

    // 3. Notify admin via Resend
    const resendKey = process.env.RESEND_API_KEY;
    const adminEmail = process.env.ADMIN_EMAIL || 'info@rayidatech.org';
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'contact@rayidatech.org';

    if (resendKey) {
      const jobListHtml = jobs
        .map(
          (j: Record<string, string>) =>
            `<li><strong>${j.company_name}</strong> — ${j.title} (<a href="${siteUrl}/admin/outreach/jobs?company=${encodeURIComponent(j.company_name)}&title=${encodeURIComponent(j.title)}&url=${encodeURIComponent(j.url)}">Open &amp; Draft Apply →</a>)</li>`
        )
        .join('');

      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `Rayida Tech Outreach <${fromEmail}>`,
          to: [adminEmail],
          subject: `[Rayida Tech Career Intelligence] Your ${jobs.length} New Remote Job Matches`,
          html: `
            <h2>${jobs.length} New Remote Roles Discovered</h2>
            <ul>${jobListHtml}</ul>
            <p>A draft outreach campaign has been prepared for your review.</p>
            <p><a href="${reviewUrl}" style="display:inline-block;padding:12px 20px;background:#3b5bfa;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Review Draft &amp; Confirm Send →</a></p>
          `,
        }),
      });
    }

    return NextResponse.json({
      ok: true,
      found: jobs.length,
      reviewUrl,
      notified: Boolean(resendKey),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Cron digest failed' },
      { status: 500 }
    );
  }
}
