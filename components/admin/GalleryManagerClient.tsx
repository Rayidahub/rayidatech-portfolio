'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Trash2, ExternalLink, Loader2, Images, SlidersHorizontal, Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/browser';
import type { GraphicsShotItem } from '@/components/admin/GraphicsGalleryFields';

export interface AdminGalleryItem {
  projectId: string;
  projectTitle: string;
  projectSlug: string;
  shotId: string;
  image: string;
  caption: string;
  stage: string;
}

export default function GalleryManagerClient({
  initialItems,
}: {
  initialItems: AdminGalleryItem[];
}) {
  const [items, setItems] = useState<AdminGalleryItem[]>(initialItems);
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const [columns, setColumns] = useState<'2' | '3' | '4'>('3');
  const [hoverStyle, setHoverStyle] = useState<'zoom' | 'glow'>('glow');
  const [savedPrefs, setSavedPrefs] = useState(false);

  const handleRemove = async (item: AdminGalleryItem) => {
    const key = `${item.projectId}:${item.shotId}`;
    if (!confirm(`Remove this image from "${item.projectTitle}" gallery?`)) return;

    setRemovingKey(key);
    try {
      const supabase = createClient();
      const { data: proj } = await supabase
        .from('projects')
        .select('case_study')
        .eq('id', item.projectId)
        .single();

      const cs = (proj?.case_study as Record<string, unknown>) || {};
      const currentShots = Array.isArray(cs.graphics_gallery)
        ? (cs.graphics_gallery as GraphicsShotItem[])
        : [];
      const nextShots = currentShots.filter(
        (s) => s.id !== item.shotId && s.image !== item.image
      );

      const { error } = await supabase
        .from('projects')
        .update({
          case_study: {
            ...cs,
            graphics_gallery: nextShots,
          },
        })
        .eq('id', item.projectId);

      if (!error) {
        setItems((prev) =>
          prev.filter(
            (x) => !(x.projectId === item.projectId && x.shotId === item.shotId)
          )
        );
      }
    } finally {
      setRemovingKey(null);
    }
  };

  const handleSavePrefs = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        'rayida_gallery_prefs',
        JSON.stringify({ columns, hoverStyle })
      );
    }
    setSavedPrefs(true);
    setTimeout(() => setSavedPrefs(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Appearance & Layout Customizer */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#3b5bfa]/10 text-[#3b5bfa] flex items-center justify-center">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Gallery Look &amp; Feel
            </h2>
            <p className="text-xs text-slate-500">
              Customize columns and hover animation for your visual gallery.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={columns}
            onChange={(e) => setColumns(e.target.value as '2' | '3' | '4')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700"
          >
            <option value="2">2 Columns</option>
            <option value="3">3 Columns</option>
            <option value="4">4 Columns</option>
          </select>

          <select
            value={hoverStyle}
            onChange={(e) => setHoverStyle(e.target.value as 'zoom' | 'glow')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700"
          >
            <option value="glow">Lift &amp; Glow</option>
            <option value="zoom">Smooth Zoom</option>
          </select>

          <button
            type="button"
            onClick={handleSavePrefs}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3b5bfa] hover:bg-[#2f4ce0] text-white text-xs font-medium cursor-pointer"
          >
            {savedPrefs && <Check className="w-3.5 h-3.5" />}
            {savedPrefs ? 'Saved' : 'Save Style'}
          </button>
        </div>
      </div>

      {/* Gallery Images Grid */}
      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-2">
          <Images className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-medium text-slate-700">
            No gallery images uploaded yet.
          </p>
          <p className="text-xs text-slate-500">
            Create a project with the Gallery or Graphic Design category to bulk upload images.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => {
            const key = `${item.projectId}:${item.shotId}`;
            const isRemoving = removingKey === key;

            return (
              <div
                key={key}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div className="bg-slate-100 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.caption || item.projectTitle}
                    className="w-full h-auto block"
                  />
                </div>

                <div className="p-3.5 space-y-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {item.projectTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.caption || item.stage || 'Gallery Image'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <Link
                      href={`/admin/projects/${item.projectId}/edit`}
                      className="inline-flex items-center gap-1 text-xs text-[#3b5bfa] hover:underline"
                    >
                      Edit Project
                      <ExternalLink className="w-3 h-3" />
                    </Link>

                    <button
                      type="button"
                      disabled={isRemoving}
                      onClick={() => handleRemove(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-medium cursor-pointer disabled:opacity-50"
                    >
                      {isRemoving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
