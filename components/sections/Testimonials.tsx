// components/sections/Testimonials.tsx
import { createClient } from '@/lib/supabase/server';
import Container from '@/components/ui/Container';
import Section from '@/components/ui/Section';
import GlassCard from '@/components/ui/GlassCard';
import Reveal from '@/components/ui/Reveal';
import type { Testimonial } from '@/types/testimonial';

async function getTestimonials(): Promise<Testimonial[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching testimonials:', error);
    return [];
  }

  return (data as Testimonial[]) || [];
}

export default async function Testimonials() {
  const testimonials = await getTestimonials();

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <Section className="relative bg-[var(--ink)]">
      <Container size="wide" className="relative z-10">
        <Reveal>
          <div className="max-w-2xl mb-12">
            <p className="font-mono-tight text-xs font-semibold uppercase tracking-[0.22em] text-primary mb-3">
              Client Outcomes
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-paper tracking-tight">
              Trusted by founders and growing teams.
            </h2>
          </div>
        </Reveal>

        {/* Unified Client Impact Bar */}
        <Reveal>
          <div className="bg-white rounded-2xl p-6 sm:p-8 mb-8 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 shadow-[0_1px_3px_rgba(15,17,21,0.04),0_4px_12px_rgba(15,17,21,0.03)]">
            <div>
              <p className="font-display text-3xl font-semibold text-paper tracking-tight">3x</p>
              <p className="text-sm text-mist-1 mt-1">Faster page load &amp; conversion flow</p>
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-paper tracking-tight">24h</p>
              <p className="text-sm text-mist-1 mt-1">Project roadmap &amp; quote turnaround</p>
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-paper tracking-tight">100%</p>
              <p className="text-sm text-mist-1 mt-1">Mobile-first, SEO-ready architecture</p>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {testimonials.map((item, index) => {
            const initials = item.name
              .split(' ')
              .map((part) => part[0])
              .slice(0, 2)
              .join('')
              .toUpperCase();

            return (
              <Reveal key={item.id} index={index}>
                <GlassCard className="p-7 sm:p-8 h-full flex flex-col justify-between gap-8">
                  <p className="text-[15px] text-paper/90 leading-relaxed">
                    &ldquo;{item.testimonial}&rdquo;
                  </p>

                  <div className="flex items-center gap-3.5 pt-2">
                    <div className="w-10 h-10 rounded-full bg-[var(--ink)] text-primary font-display text-xs font-semibold flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-paper truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-mist-2 truncate">
                        {item.role}
                        {item.role && item.company && ', '}
                        {item.company}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
