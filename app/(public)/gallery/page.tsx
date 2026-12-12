import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { filterPublishedProjects } from '@/lib/project-status';
import type { Project } from '@/types/project';
import Container from '@/components/ui/Container';
import Section from '@/components/ui/Section';
import ProjectNaturalGallery from '@/components/projects/ProjectNaturalGallery';
import type { GraphicsShotItem } from '@/components/admin/GraphicsGalleryFields';

export const revalidate = 3600;

export const metadata = {
  title: 'Graphics & Visual Gallery | Rayida Tech',
  description: 'A curated visual gallery of graphic design, brand visuals, and creative works.',
};

export default async function GalleryPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });

  const published = filterPublishedProjects((data || []) as Project[]);
  const allShots: GraphicsShotItem[] = [];

  for (const project of published) {
    const cs = project.case_study as Record<string, unknown> | undefined;
    const gallery = Array.isArray(cs?.graphics_gallery)
      ? (cs.graphics_gallery as GraphicsShotItem[])
      : [];

    if (gallery.length > 0) {
      for (const shot of gallery) {
        if (shot?.image) {
          allShots.push({
            ...shot,
            caption: shot.caption || project.title,
          });
        }
      }
    } else {
      const cat = typeof cs?.category === 'string' ? cs.category.toLowerCase() : '';
      const isGraphics =
        cat.includes('graphic') ||
        cat.includes('gallery') ||
        Boolean(
          project.tags?.some(
            (t) =>
              t.toLowerCase().includes('graphic') ||
              t.toLowerCase().includes('gallery')
          )
        );
      const img = project.card_image || project.cover_image;
      if (isGraphics && img) {
        allShots.push({
          id: `proj-${project.id}`,
          stage: 'Final Shot',
          caption: project.title,
          image: img,
        });
      }
    }
  }

  return (
    <main className="pt-28 pb-20">
      <Section spacing="tight">
        <Container size="wide">
          <div className="mb-8">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-xs font-mono-tight text-mist-2 hover:text-paper transition-colors mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-secondary" />
              Back to Projects
            </Link>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-paper">
              Visual <span className="gradient-text">Gallery</span>
            </h1>
            <p className="text-sm text-mist-1 mt-2 max-w-2xl">
              Every graphic and visual piece displayed in its natural proportions. Click any image to inspect full-screen.
            </p>
          </div>

          {allShots.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center border border-(--line)">
              <p className="text-sm text-mist-2">No gallery images published yet.</p>
            </div>
          ) : (
            <ProjectNaturalGallery shots={allShots} />
          )}
        </Container>
      </Section>
    </main>
  );
}
