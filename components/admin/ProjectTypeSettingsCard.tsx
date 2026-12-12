'use client';

import { useEffect, useState } from 'react';
import { SlidersHorizontal, Check, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { PROJECT_TYPES, type ProjectType } from '@/types/project';
import {
  DEFAULT_PROJECT_TYPE_META,
  getProjectTypeOverrides,
  saveProjectTypeOverrides,
  getCustomProjectTypes,
  saveCustomProjectTypes,
  type ProjectTypeOverrides,
  type CustomProjectTypeItem,
} from '@/lib/project-type-config';

export default function ProjectTypeSettingsCard() {
  const [overrides, setOverrides] = useState<ProjectTypeOverrides>({});
  const [customTypes, setCustomTypes] = useState<CustomProjectTypeItem[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setOverrides(getProjectTypeOverrides());
    setCustomTypes(getCustomProjectTypes());
  }, []);

  const updateField = (
    type: ProjectType,
    field: 'label' | 'description',
    val: string
  ) => {
    setOverrides((prev) => ({
      ...prev,
      [type]: {
        label: prev[type]?.label ?? DEFAULT_PROJECT_TYPE_META[type].label,
        description:
          prev[type]?.description ?? DEFAULT_PROJECT_TYPE_META[type].description,
        [field]: val,
      },
    }));
    setSaved(false);
  };

  const handleSave = () => {
    saveProjectTypeOverrides(overrides);
    saveCustomProjectTypes(customTypes);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setOverrides({});
    setCustomTypes([]);
    saveProjectTypeOverrides({});
    saveCustomProjectTypes([]);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleAddCustomType = () => {
    setCustomTypes((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: 'New Project Type',
        description: 'Custom project workflow & deliverables',
      },
    ]);
    setSaved(false);
  };

  const handleDeleteCustomType = (id: string) => {
    setCustomTypes((prev) => prev.filter((item) => item.id !== id));
    setSaved(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#3b5bfa]" />
            Project Type Labels &amp; Descriptions
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Customize how the 4 Project Type options appear in the New/Edit Project dropdown.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddCustomType}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#3b5bfa]/30 bg-[#3b5bfa]/10 text-[#3b5bfa] hover:bg-[#3b5bfa]/20 text-xs font-medium cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Type
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#3b5bfa] hover:bg-[#2f4ce0] text-white text-xs font-medium cursor-pointer"
          >
            {saved ? <Check className="w-3.5 h-3.5" /> : null}
            {saved ? 'Saved' : 'Save Labels'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PROJECT_TYPES.map((type) => {
          const currentLabel =
            overrides[type]?.label ?? DEFAULT_PROJECT_TYPE_META[type].label;
          const currentDesc =
            overrides[type]?.description ??
            DEFAULT_PROJECT_TYPE_META[type].description;

          return (
            <div
              key={type}
              className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-slate-50/50"
            >
              <div className="text-[11px] font-mono-tight uppercase text-slate-400">
                Key: {type}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Display Label
                </label>
                <input
                  type="text"
                  value={currentLabel}
                  onChange={(e) => updateField(type, 'label', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={currentDesc}
                  onChange={(e) => updateField(type, 'description', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
                />
              </div>
            </div>
          );
        })}

        {customTypes.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-[#3b5bfa]/30 p-4 space-y-2.5 bg-[#3b5bfa]/[0.03]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-tight uppercase text-[#3b5bfa]">
                Custom Type
              </span>
              <button
                type="button"
                onClick={() => handleDeleteCustomType(item.id)}
                className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Display Label
              </label>
              <input
                type="text"
                value={item.label}
                onChange={(e) => {
                  setCustomTypes((prev) =>
                    prev.map((t) =>
                      t.id === item.id ? { ...t, label: e.target.value } : t
                    )
                  );
                  setSaved(false);
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Description
              </label>
              <input
                type="text"
                value={item.description}
                onChange={(e) => {
                  setCustomTypes((prev) =>
                    prev.map((t) =>
                      t.id === item.id ? { ...t, description: e.target.value } : t
                    )
                  );
                  setSaved(false);
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3b5bfa]/30"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
