export type ProjectWizardStepId = 'classification' | 'details' | 'case_study' | 'preview';

export interface ProjectWizardStep {
  id: ProjectWizardStepId;
  number: number;
  title: string;
  subtitle: string;
}

export const PROJECT_WIZARD_STEPS: ProjectWizardStep[] = [
  {
    id: 'classification',
    number: 1,
    title: 'Classification',
    subtitle: 'Project type & category',
  },
  {
    id: 'details',
    number: 2,
    title: 'Details & Media',
    subtitle: 'Title, covers & metadata',
  },
  {
    id: 'case_study',
    number: 3,
    title: 'Case Study',
    subtitle: 'Architecture & deliverables',
  },
  {
    id: 'preview',
    number: 4,
    title: 'Preview & Publish',
    subtitle: 'Review before going live',
  },
];

export function getStepIndex(stepId: ProjectWizardStepId): number {
  const idx = PROJECT_WIZARD_STEPS.findIndex((s) => s.id === stepId);
  return idx >= 0 ? idx : 0;
}

export function getNextStep(stepId: ProjectWizardStepId): ProjectWizardStepId | null {
  const idx = getStepIndex(stepId);
  if (idx < PROJECT_WIZARD_STEPS.length - 1) {
    return PROJECT_WIZARD_STEPS[idx + 1].id;
  }
  return null;
}

export function getPrevStep(stepId: ProjectWizardStepId): ProjectWizardStepId | null {
  const idx = getStepIndex(stepId);
  if (idx > 0) {
    return PROJECT_WIZARD_STEPS[idx - 1].id;
  }
  return null;
}

export function isFirstStep(stepId: ProjectWizardStepId): boolean {
  return getStepIndex(stepId) === 0;
}

export function isLastStep(stepId: ProjectWizardStepId): boolean {
  return getStepIndex(stepId) === PROJECT_WIZARD_STEPS.length - 1;
}
