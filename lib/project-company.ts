export function getProjectCompany(project: {
  case_study?: Record<string, unknown> | null;
}): string {
  const raw = project?.case_study?.company_name;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function extractUniqueCompanies(
  projects: Array<{ case_study?: Record<string, unknown> | null }>
): string[] {
  const set = new Set<string>();
  for (const p of projects) {
    const company = getProjectCompany(p);
    if (company) set.add(company);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
