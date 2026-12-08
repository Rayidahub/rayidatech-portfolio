'use client';

import { ArrowLeft, ArrowRight, Check, Eye, FileEdit, Globe, Loader2 } from 'lucide-react';
import {
  PROJECT_WIZARD_STEPS,
  getStepIndex,
  isFirstStep,
  isLastStep,
  type ProjectWizardStepId,
} from '@/lib/project-wizard';
import { getProjectCardImage } from '@/lib/project-card-image';

export interface ProjectWizardPreviewData {
  title: string;
  slug: string;
  description: string;
  cover_image: string;
  card_image?: string;
  role: string;
  duration: string;
  featured: boolean;
  project_type: string;
  category: string;
  tags: string;
}

interface ProjectWizardStepperProps {
  currentStep: ProjectWizardStepId;
  onStepSelect: (step: ProjectWizardStepId) => void;
}

export function ProjectWizardStepper({
  currentStep,
  onStepSelect,
}: ProjectWizardStepperProps) {
  const currentIdx = getStepIndex(currentStep);

  return (
    <nav aria-label="Project setup steps" className="w-full">
      <ol className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PROJECT_WIZARD_STEPS.map((step, idx) => {
          const isActive = step.id === currentStep;
          const isCompleted = idx < currentIdx;

          return (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => onStepSelect(step.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-primary/10 border-primary/40 shadow-sm'
                    : isCompleted
                    ? 'bg-emerald-500/5 border-emerald-500/25 hover:bg-emerald-500/10'
                    : 'bg-white/[0.02] border-(--line) hover:bg-white/[0.04]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono-tight font-semibold shrink-0 ${
                    isActive
                      ? 'bg-primary text-white'
                      : isCompleted
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-white/5 text-mist-2 border border-(--line)'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.number}
                </span>
                <div className="min-w-0">
                  <div
                    className={`text-xs font-medium truncate ${
                      isActive ? 'text-primary' : isCompleted ? 'text-emerald-700' : 'text-mist-1'
                    }`}
                  >
                    {step.title}
                  </div>
                  <div className="text-[10px] text-mist-2 truncate">{step.subtitle}</div>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

interface ProjectWizardFooterProps {
  currentStep: ProjectWizardStepId;
  saving: boolean;
  mode: 'new' | 'edit';
  onBack: () => void;
  onNext: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
}

export function ProjectWizardFooter({
  currentStep,
  saving,
  mode,
  onBack,
  onNext,
  onSaveDraft,
  onPublish,
}: ProjectWizardFooterProps) {
  const first = isFirstStep(currentStep);
  const last = isLastStep(currentStep);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-(--line)">
      <div>
        {!first && (
          <button
            type="button"
            onClick={onBack}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white/5 hover:bg-white/10 text-mist-1 border border-(--line) transition-colors cursor-pointer disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        )}
      </div>

      <div className="flex items-center gap-2.5 ml-auto">
        <button
          type="button"
          onClick={onSaveDraft}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 transition-colors cursor-pointer disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileEdit className="w-4 h-4" />}
          {mode === 'edit' ? 'Update Draft' : 'Save as Draft'}
        </button>

        {!last ? (
          <button
            type="button"
            onClick={onNext}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-primary hover:bg-primary/90 text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            Next Section
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onPublish}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
            {mode === 'edit' ? 'Save & Publish' : 'Publish Project'}
          </button>
        )}
      </div>
    </div>
  );
}

interface ProjectWizardPreviewProps {
  form: ProjectWizardPreviewData;
}

export function ProjectWizardPreview({ form }: ProjectWizardPreviewProps) {
  const cardCover = getProjectCardImage({
    card_image: form.card_image,
    cover_image: form.cover_image,
  });

  const tags = form.tags
    ? form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="rounded-xl bg-white/[0.02] border border-(--line) p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Pre-Publish Preview</h3>
            <p className="text-xs text-mist-2">
              Review how your project will appear before publishing it live.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono-tight px-2.5 py-1 rounded-full bg-secondary/15 text-secondary border border-secondary/25">
            {form.project_type}
          </span>
          {form.category && (
            <span className="text-[11px] font-mono-tight px-2.5 py-1 rounded-full bg-white/5 text-mist-1 border border-(--line)">
              {form.category}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        <div className="rounded-xl overflow-hidden border border-(--line) bg-black/30 aspect-[4/3] flex items-center justify-center">
          {cardCover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cardCover}
              alt={form.title || 'Project cover preview'}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xs font-mono-tight text-mist-2">No cover image uploaded</span>
          )}
        </div>

        <div className="md:col-span-2 space-y-3">
          <div>
            <h4 className="text-xl font-display font-semibold text-white">
              {form.title || 'Untitled Project'}
            </h4>
            <p className="text-xs font-mono-tight text-mist-2 mt-0.5">
              /projects/{form.slug || 'project-slug'}
            </p>
          </div>

          <p className="text-sm text-mist-1 leading-relaxed">
            {form.description || 'No project description provided yet.'}
          </p>

          <div className="flex flex-wrap gap-3 text-xs text-mist-2 pt-1">
            {form.role && <span>Role: <strong className="text-mist-1">{form.role}</strong></span>}
            {form.duration && <span>Duration: <strong className="text-mist-1">{form.duration}</strong></span>}
            {form.featured && (
              <span className="text-amber-300 font-medium">★ Featured on Home</span>
            )}
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 border border-(--line) text-mist-1"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
