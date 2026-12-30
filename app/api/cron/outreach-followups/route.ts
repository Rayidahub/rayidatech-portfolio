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

  const serviceUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || 'Rayida Tech <contact@mail.rayidatech.org>';

  if (!serviceUrl || !serviceKey) {
    return NextResponse.json({ error: 'Supabase credentials missing' }, { status: 500 });
  }

  const supabase = createAdminClient(serviceUrl, serviceKey);
  const { data: contacts, error } = await supabase
    .from('outreach_contacts')
    .select('id, business_name, contact_name, email, business_type, outreach_status, last_contacted_at, tags')
    .eq('outreach_status', 'Email Sent')
    .not('email', 'is', null)
    .not('last_contacted_at', 'is', null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const now = Date.now();
  let day3Sent = 0;
  let day7Sent = 0;
  let day14Sent = 0;
  let skipped = 0;

  for (const contact of contacts || []) {
    if (!contact.email || !contact.last_contacted_at) {
      skipped++;
      continue;
    }

    const daysSince = (now - new Date(contact.last_contacted_at).getTime()) / (1000 * 60 * 60 * 24);
    const tags: string[] = Array.isArray(contact.tags) ? contact.tags : [];
    const firstName = contact.contact_name?.split(' ')[0] || 'there';
    const niche = contact.business_type || 'your business';

    let step: 'day3' | 'day7' | 'day14' | null = null;
    if (daysSince >= 14 && !tags.includes('followup_day14')) {
      step = 'day14';
    } else if (daysSince >= 7 && daysSince < 14 && !tags.includes('followup_day7')) {
      step = 'day7';
    } else if (daysSince >= 3 && daysSince < 7 && !tags.includes('followup_day3')) {
      step = 'day3';
    }

    if (!step) {
      skipped++;
      continue;
    }

    const subject =
      step === 'day3'
        ? `Quick follow-up: ${contact.business_name} website & growth ideas`
        : step === 'day7'
          ? `2-min growth opportunity for ${contact.business_name}`
          : `Final check-in: 2-min audit for ${contact.business_name}`;

    const html =
      step === 'day3'
        ? `<p>Hi ${firstName},</p>
           <p>Just bumping my previous note in case it got buried. I put together a few quick ideas on how <strong>${contact.business_name}</strong> can attract and convert more ${niche} clients online.</p>
           <p>Would you be open to a quick 15-minute call this week? You can reply here or message me directly on <a href="https://wa.link/tlezg8">WhatsApp</a>.</p>
           <p>Best,<br/>Raymond Gaius — Rayida Tech</p>`
        : step === 'day7'
          ? `<p>Hi ${firstName},</p>
             <p>I wanted to share a quick example of how we help ${niche} businesses turn visitors into paying clients with high-converting websites and automated workflows: <a href="https://rayidatech.org/projects/rayida-tech-automated-outreach-lead-engine">see our latest case study</a>.</p>
             <p>Happy to walk you through a tailored 2-minute audit for <strong>${contact.business_name}</strong>—just reply here or message me on <a href="https://wa.link/tlezg8">WhatsApp</a>.</p>
             <p>Best,<br/>Raymond Gaius — Rayida Tech</p>`
          : `<p>Hi ${firstName},</p>
             <p>I won't keep filling your inbox—just wanted to leave the door open if <strong>${contact.business_name}</strong> is looking to upgrade its website or digital presence this quarter.</p>
             <p>Whenever you're ready, you can book a free 15-minute strategy call at <a href="https://rayidatech.org/contact">rayidatech.org/contact</a> or chat on <a href="https://wa.link/tlezg8">WhatsApp</a>.</p>
             <p>Wishing you continued growth,<br/>Raymond Gaius — Rayida Tech</p>`;

    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [contact.email],
          subject,
          html,
        }),
      });

      if (!res.ok) {
        skipped++;
        continue;
      }
    }

    const nextTag = `followup_${step}`;
    const nextTags = Array.from(new Set([...tags, nextTag]));

    await supabase
      .from('outreach_contacts')
      .update({
        tags: nextTags,
        ...(step === 'day14' ? { outreach_status: 'Follow-Up Required' } : {}),
      })
      .eq('id', contact.id);

    if (step === 'day3') day3Sent++;
    else if (step === 'day7') day7Sent++;
    else day14Sent++;
  }

  return NextResponse.json({
    ok: true,
    checked: contacts?.length || 0,
    day3Sent,
    day7Sent,
    day14Sent,
    skipped,
  });
}
