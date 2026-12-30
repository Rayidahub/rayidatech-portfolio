// components/sections/Testimonials.tsx
import { Quote } from 'lucide-react';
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
    <Section className="relative overflow-hidden bg-ink-deep">
      {/* Subtle dot pattern overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'radial-gradient(circle, var(--paper) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
        aria-hidden="true"
      />

      {/* Decorative radial glow behind heading */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(var(--primary-rgb), 0.35) 0%, transparent 60%)',
        }}
        aria-hidden="true"
      />

      <Container size="default" className="relative z-10">
        <Reveal>
          <div className="text-center mb-12">
            <Quote className="w-10 h-10 text-secondary/30 mx-auto mb-4" />
            <h2 className="font-display text-3xl md:text-4xl font-semibold">
              What Our Clients{' '}
              <span className="gradient-text">Say</span>
            </h2>
          </div>
        </Reveal>

        {/* Client Impact & Results Strip */}
        <Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="glass rounded-xl p-5 text-center border border-(--line)">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-secondary">3x</p>
              <p className="text-xs text-mist-1 mt-1">Average faster load &amp; conversion flow</p>
            </div>
            <div className="glass rounded-xl p-5 text-center border border-(--line)">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-paper">24h</p>
              <p className="text-xs text-mist-1 mt-1">Project roadmap &amp; quote turnaround</p>
            </div>
            <div className="glass rounded-xl p-5 text-center border border-(--line)">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-secondary">100%</p>
              <p className="text-xs text-mist-1 mt-1">Mobile-first, SEO-ready architecture</p>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item, index) => (
            <Reveal
              key={item.id}
              index={index}
              direction={index % 2 === 0 ? 'left' : 'right'}
            >
              <GlassCard className="p-6 group relative h-full">
                <div className="flex items-center justify-between mb-3">
                  <Quote className="w-6 h-6 text-secondary/30" aria-hidden="true" />
                  <span className="font-mono-tight text-[10px] text-mist-2 tabular-nums">
                    {String(index + 1).padStart(2, '0')} / {String(testimonials.length).padStart(2, '0')}
                  </span>
                </div>
                <p className="text-sm text-mist-1 leading-relaxed mb-6 italic border-l-2 border-(--line-strong) pl-4">
                  &ldquo;{item.testimonial}&rdquo;
                </p>
                <div className="border-t border-(--line) pt-4">
                  <p className="font-display text-sm font-semibold text-paper group-hover:text-secondary transition-colors duration-300">
                    {item.name}
                  </p>
                  <p className="text-xs text-mist-2">
                    {item.role}
                    {item.role && item.company && ', '}
                    {item.company}
                  </p>
                </div>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
