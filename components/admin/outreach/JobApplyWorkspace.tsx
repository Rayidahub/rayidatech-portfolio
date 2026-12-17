'use client';

import { useState, useEffect } from 'react';
import {
  Briefcase,
  Sparkles,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Trash2,
  Loader2,
  Link2,
} from 'lucide-react';

interface JobApplyWorkspaceProps {
  initialCompany: string;
  initialTitle: string;
  initialUrl: string;
}

const DEFAULT_FEEDS = [
  'https://remotive.com/api/remote-jobs?limit=25',
  'https://remoteok.com/api',
  'https://www.arbeitnow.com/api/job-board-api',
];

export default function JobApplyWorkspace({
  initialCompany,
  initialTitle,
  initialUrl,
}: JobApplyWorkspaceProps) {
  const [company] = useState(initialCompany);
  const [title] = useState(initialTitle);
  const [url] = useState(initialUrl);

  const [subject, setSubject] = useState(
    initialTitle
      ? `Application / Partnership: ${initialTitle} — Raymond Gaius (Rayida Tech)`
      : 'Product & Engineering Support — Raymond Gaius'
  );
  const [body, setBody] = useState(
    initialCompany || initialTitle
      ? `Hello ${initialCompany || 'Hiring Team'},\n\nI saw your opening for ${
          initialTitle || 'this role'
        } and wanted to reach out directly.\n\nI'm Raymond Gaius, founder and lead product engineer at Rayida Tech (https://rayidatech.org). I specialize in Next.js, TypeScript, UI/UX systems, and rapid product delivery.\n\nI'd love to share relevant case studies or jump on a quick 5-minute call this week.\n\nBest regards,\nRaymond Gaius\nhttps://rayidatech.org`
      : ''
  );

  const [drafting, setDrafting] = useState(false);
  const [copied, setCopied] = useState(false);

  const [feeds, setFeeds] = useState<string[]>(DEFAULT_FEEDS);
  const [newFeedUrl, setNewFeedUrl] = useState('');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('rayida_custom_job_feeds');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) setFeeds(parsed);
      }
    } catch {
      // Ignore
    }
  }, []);

  const saveFeeds = (next: string[]) => {
    setFeeds(next);
    try {
      window.localStorage.setItem('rayida_custom_job_feeds', JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleAiTailor = async () => {
    setDrafting(true);
    try {
      const res = await fetch('/api/outreach/ai-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_name: company || 'Hiring Team',
          category: title || 'Remote Tech Role',
          city: 'Remote',
          signals: [`Hiring for ${title}`, url ? `Posting: ${url}` : ''],
        }),
      });
      const data = await res.json();
      if (res.ok && data.body) {
        setSubject(data.subject || subject);
        setBody(data.body);
      }
    } finally {
      setDrafting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-[#3b5bfa]" />
          Job Application &amp; Feed Workspace
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Review discovered roles, tailor your application message with Gemini AI, and manage your job feed sources.
        </p>
      </div>

      {/* Tailored Application Draft Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {title ? `${company} — ${title}` : 'Tailored Application Draft'}
            </h2>
            {url && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#3b5bfa] hover:underline mt-0.5"
              >
                View Original Job Post <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={drafting}
              onClick={handleAiTailor}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              {drafting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#3b5bfa]" />
              )}
              Tailor with Gemini AI
            </button>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3b5bfa] hover:bg-[#2f4ce0] text-white text-xs font-medium cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy Application'}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Subject Line
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Tailored Message
            </label>
            <textarea
              rows={9}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
            />
          </div>
        </div>
      </div>

      {/* Super Admin Custom Job Feed URLs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#3b5bfa]" />
            Job Feed Sources (Super Admin)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Active job board APIs and custom feed URLs monitored for new roles.
          </p>
        </div>

        <div className="flex gap-2">
          <input
            type="url"
            value={newFeedUrl}
            onChange={(e) => setNewFeedUrl(e.target.value)}
            placeholder="https://example.com/jobs.json"
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
          />
          <button
            type="button"
            onClick={() => {
              const trimmed = newFeedUrl.trim();
              if (!trimmed || feeds.includes(trimmed)) return;
              saveFeeds([...feeds, trimmed]);
              setNewFeedUrl('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3b5bfa] hover:bg-[#2f4ce0] text-white text-xs font-medium cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Feed URL
          </button>
        </div>

        <ul className="space-y-2">
          {feeds.map((feed) => (
            <li
              key={feed}
              className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700"
            >
              <span className="truncate font-mono-tight">{feed}</span>
              <button
                type="button"
                onClick={() => saveFeeds(feeds.filter((f) => f !== feed))}
                className="text-red-500 hover:text-red-600 cursor-pointer shrink-0"
                title="Remove feed"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
