'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, ArrowRight, SlidersHorizontal } from 'lucide-react';

export interface ProjectPriceRange {
  enabled?: boolean;
  min: number;
  max: number;
  currency?: string;
}

interface ProjectBudgetSliderProps {
  projectTitle: string;
  priceRange: ProjectPriceRange;
}

export default function ProjectBudgetSlider({
  projectTitle,
  priceRange,
}: ProjectBudgetSliderProps) {
  const min = Number(priceRange.min) || 0;
  const max = Number(priceRange.max) || 0;
  const currency = priceRange.currency || '₦';
  const step = Math.max(1000, Math.round((max - min) / 20 / 1000) * 1000 || 5000);

  const [selected, setSelected] = useState<number>(
    Math.round((min + max) / 2 / step) * step || min
  );

  if (!priceRange.enabled || max <= min) return null;

  const formattedSelected = `${currency}${selected.toLocaleString()}`;
  const formattedMin = `${currency}${min.toLocaleString()}`;
  const formattedMax = `${currency}${max.toLocaleString()}`;

  const whatsappText = encodeURIComponent(
    `Hi Raymond, I viewed "${projectTitle}" on your portfolio and I'm interested in something similar with a budget around ${formattedSelected}.`
  );
  const whatsappUrl = `https://wa.me/2347014478376?text=${whatsappText}`;
  const contactUrl = `/contact?topic=${encodeURIComponent(
    `${projectTitle} (${formattedSelected} budget)`
  )}`;

  return (
    <div className="glass rounded-2xl border border-(--line) p-6 sm:p-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="font-mono-tight text-[11px] uppercase tracking-[0.2em] text-secondary flex items-center gap-1.5 mb-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Estimated Investment Range
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-paper">
            Want something similar? Pick your budget
          </h3>
        </div>
        <div className="px-4 py-2 rounded-xl bg-primary/15 border border-primary/30 text-right shrink-0">
          <span className="block text-[10px] font-mono-tight uppercase text-mist-2">
            Selected Budget
          </span>
          <span className="font-display text-2xl font-bold text-primary">
            {formattedSelected}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={selected}
          onChange={(e) => setSelected(Number(e.target.value))}
          aria-label="Select estimated project budget"
          className="w-full accent-[#8000ff] cursor-pointer h-2 rounded-lg bg-white/10"
        />
        <div className="flex items-center justify-between text-xs font-mono-tight text-mist-2">
          <span>{formattedMin}</span>
          <span>{formattedMax}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          Discuss on WhatsApp ({formattedSelected})
        </a>

        <Link
          href={contactUrl}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-medium transition-colors"
        >
          Send Project Brief
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
