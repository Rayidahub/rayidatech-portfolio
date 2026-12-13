'use client';

import { useState, useEffect } from 'react';
import { Images, X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { GraphicsShotItem } from '@/components/admin/GraphicsGalleryFields';

interface ProjectNaturalGalleryProps {
  shots: GraphicsShotItem[];
}

export default function ProjectNaturalGallery({ shots }: ProjectNaturalGalleryProps) {
  const validShots = shots.filter((s) => Boolean(s?.image));
  const [isOpen, setIsOpen] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [columns, setColumns] = useState<'2' | '3' | '4'>('3');
  const [hoverStyle, setHoverStyle] = useState<'zoom' | 'glow'>('glow');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('rayida_gallery_prefs');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.columns) setColumns(parsed.columns);
        if (parsed?.hoverStyle) setHoverStyle(parsed.hoverStyle);
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((i) => (i !== null ? (i + 1) % validShots.length : null));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((i) =>
          i !== null ? (i - 1 + validShots.length) % validShots.length : null
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, validShots.length]);

  if (validShots.length === 0) return null;

  const colClass =
    columns === '2'
      ? 'columns-1 sm:columns-2'
      : columns === '4'
      ? 'columns-1 sm:columns-2 lg:columns-4'
      : 'columns-1 sm:columns-2 lg:columns-3';

  return (
    <section id="gallery" className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-tight text-[11px] uppercase tracking-[0.2em] text-secondary mb-1">
            Visual Showcase
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-paper">
            Project Gallery
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/25 text-xs font-medium transition-all cursor-pointer"
        >
          <Images className="w-4 h-4" />
          {isOpen ? `Hide Gallery (${validShots.length})` : `View Gallery (${validShots.length})`}
        </button>
      </div>

      {isOpen && (
        <div className={`${colClass} gap-4 space-y-4`}>
          {validShots.map((shot, idx) => (
            <div
              key={shot.id || idx}
              onClick={() => setActiveIndex(idx)}
              className={`break-inside-avoid relative rounded-xl overflow-hidden border border-(--line) bg-white/[0.02] cursor-zoom-in group transition-all duration-300 ${
                hoverStyle === 'glow'
                  ? 'hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/20'
                  : 'hover:border-secondary/40'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.image}
                alt={shot.caption || shot.stage || `Gallery image ${idx + 1}`}
                loading="lazy"
                className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]"
              />
              {(shot.caption || shot.stage) && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-xs font-medium text-white truncate">
                    {shot.caption || shot.stage}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeIndex !== null && validShots[activeIndex] && (
        <div
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close gallery preview"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {validShots.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((i) =>
                    i !== null ? (i - 1 + validShots.length) % validShots.length : 0
                  );
                }}
                aria-label="Previous image"
                className="absolute left-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((i) =>
                    i !== null ? (i + 1) % validShots.length : 0
                  );
                }}
                aria-label="Next image"
                className="absolute right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center gap-3 max-w-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={validShots[activeIndex].image}
              alt={validShots[activeIndex].caption || 'Gallery preview'}
              className="max-w-full max-h-[85vh] w-auto h-auto rounded-xl object-contain"
            />
            <p className="text-xs font-mono-tight text-mist-2">
              {activeIndex + 1} / {validShots.length}
              {validShots[activeIndex].caption
                ? ` — ${validShots[activeIndex].caption}`
                : ''}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
