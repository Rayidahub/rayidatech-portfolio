import type { ProjectType } from '@/types/project';

export interface ProjectTypeOverride {
  label: string;
  description: string;
}

export interface CustomProjectTypeItem {
  id: string;
  label: string;
  description: string;
}

export type ProjectTypeOverrides = Partial<Record<ProjectType, ProjectTypeOverride>>;

export const PROJECT_TYPE_STORAGE_KEY = 'rayida_project_type_overrides';
export const CUSTOM_PROJECT_TYPES_KEY = 'rayida_custom_project_types';

export const DEFAULT_PROJECT_TYPE_META: Record<ProjectType, ProjectTypeOverride> = {
  'UI/UX Design': {
    label: 'UI/UX Design',
    description: 'User flows, wireframes, component design systems & interactive screens',
  },
  'Brand Identity': {
    label: 'Brand Identity',
    description: 'Logo suite, color system, typography, merch, packaging & brand guidelines',
  },
  'Web Development': {
    label: 'Web Development',
    description: 'Full-stack engineering, APIs, database architecture & cloud deployment',
  },
  'Other / General': {
    label: 'Other / General',
    description: 'Multidisciplinary case studies, marketing assets & custom deliverables',
  },
};

export function getProjectTypeOverrides(): ProjectTypeOverrides {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROJECT_TYPE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ProjectTypeOverrides;
  } catch {
    return {};
  }
}

export function saveProjectTypeOverrides(overrides: ProjectTypeOverrides): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROJECT_TYPE_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore
  }
}

export function getCustomProjectTypes(): CustomProjectTypeItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_PROJECT_TYPES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomProjectTypes(items: CustomProjectTypeItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_PROJECT_TYPES_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}
