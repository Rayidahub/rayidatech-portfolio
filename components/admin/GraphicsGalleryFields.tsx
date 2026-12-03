'use client';

import { Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import ImageUploadField from '@/components/admin/ImageUploadField';

export interface GraphicsShotItem {
  id: string;
  stage: string;
  caption: string;
  image: string;
}

const STAGE_PRESETS = [
  'Blank / Sketch',
  'Work in Progress',
  'Making Of',
  'Final Shot',
];

interface GraphicsGalleryFieldsProps {
  value: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}

export default function GraphicsGalleryFields({
  value,
  onChange,
}: GraphicsGalleryFieldsProps) {
  const shots: GraphicsShotItem[] = Array.isArray(value?.graphics_gallery)
    ? (value.graphics_gallery as GraphicsShotItem[])
    : [];

  const updateShots = (nextShots: GraphicsShotItem[]) => {
    onChange({
      ...value,
      graphics_gallery: nextShots,
    });
  };

  const addShot = () => {
    const nextStage =
      shots.length === 0
        ? 'Blank / Sketch'
        : shots.length === 1
        ? 'Making Of'
        : 'Final Shot';
    updateShots([
      ...shots,
      {
        id: `shot-${Date.now()}`,
        stage: nextStage,
        caption: '',
        image: '',
      },
    ]);
  };

  const updateShot = (id: string, patch: Partial<GraphicsShotItem>) => {
    updateShots(shots.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeShot = (id: string) => {
    updateShots(shots.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h4 className="text-sm font-semibold text-white flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-secondary" />
            Process &amp; Final Shots Gallery
          </h4>
          <p className="text-xs text-mist-2 mt-0.5">
            Add multiple images showing the progression — from blank canvas or sketch, to making-of, to the final shot.
          </p>
        </div>

        <button
          type="button"
          onClick={addShot}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-primary hover:bg-primary/90 text-white transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Shot
        </button>
      </div>

      {shots.length === 0 ? (
        <div className="rounded-xl border border-dashed border-(--line) bg-white/[0.01] p-6 text-center space-y-2">
          <p className="text-xs text-mist-1">No process or final shots added yet.</p>
          <p className="text-[11px] text-mist-2">
            Click &ldquo;Add Shot&rdquo; to upload your blank canvas, work-in-progress, or final graphic.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {shots.map((shot, idx) => (
            <div
              key={shot.id}
              className="rounded-xl border border-(--line) bg-white/[0.02] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tight text-secondary">
                  Shot #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeShot(shot.id)}
                  className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono-tight text-mist-2 mb-1">
                    Stage
                  </label>
                  <select
                    value={shot.stage}
                    onChange={(e) => updateShot(shot.id, { stage: e.target.value })}
                    className="w-full rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {STAGE_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-tight text-mist-2 mb-1">
                    Caption (Optional)
                  </label>
                  <input
                    type="text"
                    value={shot.caption}
                    onChange={(e) => updateShot(shot.id, { caption: e.target.value })}
                    placeholder="e.g. Initial wireframe sketch or final print export"
                    className="w-full rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Shot Image"
                value={shot.image}
                onChange={(url) => updateShot(shot.id, { image: url })}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
