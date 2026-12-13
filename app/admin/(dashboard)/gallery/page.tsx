import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import GalleryManagerClient, {
  type AdminGalleryItem,
} from '@/components/admin/GalleryManagerClient';
import type { GraphicsShotItem } from '@/components/admin/GraphicsGalleryFields';

export const revalidate = 0;

export default async function AdminGalleryPage() {
  const supabase = await createClient();
  const { data: projects } = await supabase
    .from('projects')
    .select('id, title, slug, case_study')
    .order('created_at', { ascending: false });

  const items: AdminGalleryItem[] = [];
  for (const proj of projects || []) {
    const cs = proj.case_study as Record<string, unknown> | undefined;
    const shots = Array.isArray(cs?.graphics_gallery)
      ? (cs.graphics_gallery as GraphicsShotItem[])
      : [];
    for (const shot of shots) {
      if (shot?.image) {
        items.push({
          projectId: proj.id,
          projectTitle: proj.title,
          projectSlug: proj.slug,
          shotId: shot.id || shot.image,
          image: shot.image,
          caption: shot.caption || '',
          stage: shot.stage || 'Final Shot',
        });
      }
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Projects
          </Link>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Gallery Manager
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Remove unwanted gallery images, edit their source projects, and customize gallery presentation.
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3b5bfa] hover:bg-[#2f4ce0] text-white text-xs font-medium shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Upload to Gallery
        </Link>
      </div>

      <GalleryManagerClient initialItems={items} />
    </div>
  );
}
