'use server';

import { revalidatePath } from 'next/cache';
import { requireAdminSession } from '@/lib/supabase/auth-guard';

/**
 * Revalidates public and admin project routes immediately after a project
 * is created, updated, or published so changes reflect live right away.
 */
export async function revalidateProjectPaths(slug?: string) {
  const auth = await requireAdminSession();
  if (!auth.authenticated) {
    return { success: false, error: auth.error || 'Unauthorized' };
  }

  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/admin/projects');
  if (slug) {
    revalidatePath(`/projects/${slug}`);
  }
  return { success: true };
}
