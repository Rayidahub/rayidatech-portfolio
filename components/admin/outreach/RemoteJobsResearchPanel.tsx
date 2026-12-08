'use client';

import { useState } from 'react';
import { Briefcase, ExternalLink, Loader2, Plus, Search, Check } from 'lucide-react';
import type { RemoteJobLead } from '@/app/api/outreach/remote-jobs/route';
import { saveOutreachContact } from '@/app/actions/outreach-contacts';

export default function RemoteJobsResearchPanel() {
  const [query, setQuery] = useState('Product Designer');
  const [source, setSource] = useState<'all' | 'remotive' | 'remoteok'>('all');
  const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState<RemoteJobLead[]>([]);
  const [searched, setSearched] = useState(false);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(
        `/api/outreach/remote-jobs?q=${encodeURIComponent(query.trim())}&source=${source}`
      );
      if (res.ok) {
        const data = await res.json();
        setJobs(Array.isArray(data?.jobs) ? data.jobs : []);
      } else {
        setJobs([]);
      }
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCompany = async (job: RemoteJobLead) => {
    setSavingId(job.id);
    try {
      const res = await saveOutreachContact({
        business_name: job.company,
        business_type: job.category || 'Remote Tech',
        location: job.location || 'Remote / Worldwide',
        notes: `Remote role: ${job.title} (${job.source}) — ${job.url}`,
      });
      if (res.success) {
        setSavedIds((prev) => ({ ...prev, [job.id]: true }));
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#3b5bfa]" />
            Remote Jobs &amp; Hiring Companies Research
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Search live remote roles from Remotive &amp; RemoteOK and save hiring companies directly to your outreach list.
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search role or skill (e.g. Product Designer, Next.js, UI/UX, AI)..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
          />
        </div>

        <select
          value={source}
          onChange={(e) => setSource(e.target.value as 'all' | 'remotive' | 'remoteok')}
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
        >
          <option value="all">All Sources</option>
          <option value="remotive">Remotive</option>
          <option value="remoteok">RemoteOK</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#3b5bfa] hover:bg-[#2f4ce0] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Search Remote Roles
        </button>
      </form>

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#3b5bfa]" />
          Searching live remote job boards...
        </div>
      ) : searched && jobs.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
          No remote roles matched &ldquo;{query}&rdquo;. Try another keyword.
        </div>
      ) : jobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {jobs.map((job) => {
            const isSaved = !!savedIds[job.id];
            const isSaving = savingId === job.id;

            return (
              <div
                key={job.id}
                className="rounded-xl border border-slate-200/80 p-4 hover:border-[#3b5bfa]/40 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                      {job.title}
                    </h3>
                    <span className="text-[10px] font-mono-tight px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                      {job.source}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#3b5bfa]">{job.company}</p>
                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-500">
                    <span>{job.location}</span>
                    {job.salary && <span>• {job.salary}</span>}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    View Job
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <button
                    type="button"
                    disabled={isSaved || isSaving}
                    onClick={() => handleSaveCompany(job)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#3b5bfa]/10 hover:bg-[#3b5bfa]/20 text-[#3b5bfa]'
                    }`}
                  >
                    {isSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isSaved ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    {isSaved ? 'Saved to Outreach' : 'Save Company'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
