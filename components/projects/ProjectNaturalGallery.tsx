'use client';

import { useState } from 'react';
import { Images, X } from 'lucide-react';
import type { GraphicsShotItem } from '@/components/admin/GraphicsGalleryFields';

interface ProjectNaturalGalleryProps {
  shots: GraphicsShotItem[];
}

export default function ProjectNaturalGallery({ shots }: ProjectNaturalGalleryProps) {
  const validShots = shots.filter((s) => Boolean(s?.image));
  const [isOpen, setIsOpen] = useState(true);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  if (validShots.length === 0) return null;

  return (
    <section id="gallery" className="mt-14 space-y-6">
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
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 text-xs font-medium transition-colors cursor-pointer"
        >
          <Images className="w-4 h-4" />
          {isOpen ? `Hide Gallery (${validShots.length})` : `View Gallery (${validShots.length})`}
        </button>
      </div>

      {isOpen && (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {validShots.map((shot, idx) => (
            <div
              key={shot.id || idx}
              onClick={() => setLightboxUrl(shot.image)}
              className="break-inside-avoid rounded-xl overflow-hidden border border-(--line) bg-white/[0.02] cursor-zoom-in group"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.image}
                alt={shot.caption || shot.stage || `Gallery image ${idx + 1}`}
                loading="lazy"
                className="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
          ))}
        </div>
      )}

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label="Close gallery preview"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxUrl}
            alt="Gallery preview"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] w-auto h-auto rounded-xl object-contain"
          />
        </div>
      )}
    </section>
  );
}
