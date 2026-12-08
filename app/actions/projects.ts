'use server';

import { revalidatePath } from 'next/cache';

/**
 * Revalidates public and admin project routes immediately after a project
 * is created, updated, or published so changes reflect live right away.
 */
export async function revalidateProjectPaths(slug?: string) {
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/admin/projects');
  if (slug) {
    revalidatePath(`/projects/${slug}`);
  }
}
