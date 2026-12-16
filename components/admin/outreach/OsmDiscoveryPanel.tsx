'use client';

import { useState } from 'react';
import {
  MapPin,
  Search,
  Loader2,
  Sparkles,
  Plus,
  Check,
  Copy,
  Globe,
} from 'lucide-react';
import type { OsmProspectLead } from '@/app/api/outreach/discover-osm/route';
import { saveOutreachContact } from '@/app/actions/outreach-contacts';

const AMENITY_OPTIONS = [
  { value: 'restaurant', label: 'Restaurants & Cafes' },
  { value: 'clinic', label: 'Clinics & Healthcare' },
  { value: 'school', label: 'Schools & Academies' },
  { value: 'hotel', label: 'Hotels & Hospitality' },
  { value: 'pharmacy', label: 'Pharmacies' },
  { value: 'bank', label: 'Financial / Microfinance' },
];

export default function OsmDiscoveryPanel() {
  const [city, setCity] = useState('Abuja');
  const [category, setCategory] = useState('restaurant');
  const [loading, setLoading] = useState(false);
  const [prospects, setProspects] = useState<OsmProspectLead[]>([]);
  const [searched, setSearched] = useState(false);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [draftingId, setDraftingId] = useState<string | null>(null);
  const [aiDraft, setAiDraft] = useState<{
    business: string;
    subject: string;
    body: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(
        `/api/outreach/discover-osm?city=${encodeURIComponent(
          city.trim()
        )}&category=${encodeURIComponent(category)}`
      );
      if (res.ok) {
        const data = await res.json();
        setProspects(Array.isArray(data?.prospects) ? data.prospects : []);
      } else {
        setProspects([]);
      }
    } catch {
      setProspects([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (p: OsmProspectLead) => {
    setSavingId(p.id);
    try {
      const res = await saveOutreachContact({
        business_name: p.business_name,
        business_type: p.category,
        location: p.city,
        email: p.email || undefined,
        phone: p.phone || undefined,
        notes: `Signals: ${p.signals.join(', ')}${p.website ? ` | Web: ${p.website}` : ''}`,
      });
      if (res.success) {
        setSavedIds((prev) => ({ ...prev, [p.id]: true }));
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleAiDraft = async (p: OsmProspectLead) => {
    setDraftingId(p.id);
    try {
      const res = await fetch('/api/outreach/ai-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_name: p.business_name,
          category: p.category,
          city: p.city,
          signals: p.signals,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiDraft({
          business: p.business_name,
          subject: data.subject,
          body: data.body,
        });
      } else {
        alert(data.error || 'Could not generate AI draft');
      }
    } finally {
      setDraftingId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] p-6 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#3b5bfa]" />
          OpenStreetMap Discovery &amp; Website Signal Scanner
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Discover local businesses for free via OpenStreetMap, scan their websites for gaps, and draft personalized pitches with Gemini AI.
        </p>
      </div>

      <form onSubmit={handleDiscover} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City (e.g. Abuja, Lagos)"
          className="sm:w-48 px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
        >
          {AMENITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#3b5bfa] hover:bg-[#2f4ce0] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Scan Area
        </button>
      </form>

      {aiDraft && (
        <div className="rounded-xl border border-[#3b5bfa]/30 bg-[#3b5bfa]/[0.03] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#3b5bfa] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Gemini AI Draft for {aiDraft.business}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(
                  `Subject: ${aiDraft.subject}\n\n${aiDraft.body}`
                );
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#3b5bfa] hover:underline cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Pitch'}
            </button>
          </div>
          <p className="text-xs font-semibold text-slate-900">
            Subject: {aiDraft.subject}
          </p>
          <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
            {aiDraft.body}
          </p>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#3b5bfa]" />
          Discovering businesses and scanning website signals...
        </div>
      ) : searched && prospects.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
          No businesses found in &ldquo;{city}&rdquo; for this category.
        </div>
      ) : prospects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {prospects.map((p) => {
            const isSaved = !!savedIds[p.id];
            const isSaving = savingId === p.id;
            const isDrafting = draftingId === p.id;

            return (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200/80 p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {p.business_name}
                    </h3>
                    <span className="text-[10px] font-mono-tight px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      Score {p.score}
                    </span>
                  </div>

                  {p.website ? (
                    <a
                      href={p.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#3b5bfa] hover:underline truncate max-w-full"
                    >
                      <Globe className="w-3 h-3 shrink-0" />
                      <span className="truncate">{p.website}</span>
                    </a>
                  ) : (
                    <span className="text-xs text-amber-600 font-medium block">
                      No website listed
                    </span>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {p.signals.map((sig) => (
                      <span
                        key={sig}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200"
                      >
                        {sig}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isDrafting}
                    onClick={() => handleAiDraft(p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer disabled:opacity-50"
                  >
                    {isDrafting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#3b5bfa]" />
                    )}
                    AI Draft Pitch
                  </button>

                  <button
                    type="button"
                    disabled={isSaved || isSaving}
                    onClick={() => handleSave(p)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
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
                    {isSaved ? 'Saved' : 'Save Lead'}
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
