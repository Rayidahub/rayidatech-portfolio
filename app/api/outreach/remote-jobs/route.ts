import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/supabase/auth-guard';

export interface RemoteJobLead {
  id: string;
  title: string;
  company: string;
  category: string;
  job_type: string;
  location: string;
  salary: string;
  url: string;
  source: 'Remotive' | 'RemoteOK';
  published_at: string;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authenticated) {
    return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 });
  }

  const query = (req.nextUrl.searchParams.get('q') || '').trim();
  const sourceFilter = (req.nextUrl.searchParams.get('source') || 'all').toLowerCase();
  const results: RemoteJobLead[] = [];

  // 1. Remotive Public API
  if (sourceFilter === 'all' || sourceFilter === 'remotive') {
    try {
      const url = `https://remotive.com/api/remote-jobs?limit=25${
        query ? `&search=${encodeURIComponent(query)}` : ''
      }`;
      const res = await fetch(url, { next: { revalidate: 300 } });
      if (res.ok) {
        const json = await res.json();
        const jobs = Array.isArray(json?.jobs) ? json.jobs : [];
        for (const j of jobs.slice(0, 20)) {
          results.push({
            id: `remotive-${j.id}`,
            title: String(j.title || 'Remote Role'),
            company: String(j.company_name || 'Unknown Company'),
            category: String(j.category || 'Software & Design'),
            job_type: String(j.job_type || 'Full-time'),
            location: String(j.candidate_required_location || 'Worldwide'),
            salary: String(j.salary || ''),
            url: String(j.url || ''),
            source: 'Remotive',
            published_at: String(j.publication_date || ''),
          });
        }
      }
    } catch {
      // Non-fatal: continue with other sources
    }
  }

  // 2. RemoteOK Public API
  if (sourceFilter === 'all' || sourceFilter === 'remoteok') {
    try {
      const res = await fetch('https://remoteok.com/api', {
        headers: { 'User-Agent': 'RayidaTech-Outreach-Research/1.0' },
        next: { revalidate: 300 },
      });
      if (res.ok) {
        const json = await res.json();
        const items = Array.isArray(json) ? json.slice(1) : [];
        const qLower = query.toLowerCase();
        const filtered = qLower
          ? items.filter((item: Record<string, unknown>) => {
              const hay = `${item.position || ''} ${item.company || ''} ${
                Array.isArray(item.tags) ? item.tags.join(' ') : ''
              }`.toLowerCase();
              return hay.includes(qLower);
            })
          : items;

        for (const j of filtered.slice(0, 20)) {
          results.push({
            id: `remoteok-${j.id || j.slug || Math.random()}`,
            title: String(j.position || 'Remote Role'),
            company: String(j.company || 'Unknown Company'),
            category: Array.isArray(j.tags) && j.tags[0] ? String(j.tags[0]) : 'Remote',
            job_type: 'Remote',
            location: String(j.location || 'Worldwide'),
            salary:
              j.salary_min && j.salary_max
                ? `$${Number(j.salary_min).toLocaleString()} - $${Number(j.salary_max).toLocaleString()}`
                : '',
            url: String(j.url || ''),
            source: 'RemoteOK',
            published_at: String(j.date || ''),
          });
        }
      }
    } catch {
      // Non-fatal
    }
  }

  return NextResponse.json({
    jobs: results,
    total: results.length,
  });
}
