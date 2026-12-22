import Link from 'next/link';
import Container from '@/components/ui/Container';
import Section from '@/components/ui/Section';
import GlassCard from '@/components/ui/GlassCard';
import Reveal from '@/components/ui/Reveal';
import { createClient } from '@/lib/supabase/server';
import type { Service } from '@/types/service';
import { ServiceIcon } from '@/lib/service-icons';

import { defaultServices } from '@/lib/data/services';

async function getServices(): Promise<Service[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('services')
      .select('id, title, slug, description, icon_name, "order"')
      .order('order', { ascending: true })
      .returns<Service[]>();

    if (error || !data || data.length === 0) {
      return defaultServices;
    }

    return data;
  } catch {
    return defaultServices;
  }
}

export default async function Services() {
  const services = await getServices();

  if (services.length === 0) return null;

  return (
    <Section className="bg-[var(--ink-deep)] relative overflow-hidden">
      {/* Background gradient mesh */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <div className="absolute -top-[20%] -left-[10%] w-[45rem] h-[45rem] rounded-full bg-radial-glow from-primary/[0.05] via-transparent to-transparent blur-3xl" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[45rem] h-[45rem] rounded-full bg-radial-glow from-secondary/[0.05] via-transparent to-transparent blur-3xl" />
      </div>
      <Container size="wide">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <p className="font-mono-tight text-xs uppercase tracking-[0.25em] text-secondary mb-3">
                What We Do
              </p>
              <h2 className="font-display text-3xl md:text-5xl font-semibold">
                End-to-end <span className="gradient-text">Digital Craft</span>
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-secondary hover:text-secondary/80 transition-colors text-sm font-medium group"
            >
              View All Services
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => {
            const accent =
              index % 2 === 0
                ? 'from-primary/20 to-secondary/10'
                : 'from-secondary/20 to-primary/10';

            return (
              <Reveal
                key={service.id}
                index={index}
                direction={index % 2 === 0 ? 'left' : 'right'}
              >
                <Link href={`/services/${service.slug}`} className="block h-full">
                  <GlassCard className="p-6 group relative overflow-hidden h-full">
                    {/* Left accent gradient strip */}
                    <div
                      className={`absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b ${accent} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                    />
                    {/* Number badge */}
                    <span className="font-mono-tight text-[10px] uppercase tracking-widest text-mist-2/40 group-hover:text-secondary/40 transition-colors duration-300">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center mb-4 icon-hover">
                      <ServiceIcon
                        name={service.icon_name}
                        className="w-5 h-5 text-secondary transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <h3 className="font-display text-lg font-semibold mb-2 text-paper group-hover:text-secondary transition-colors duration-300">
                      {service.title}
                    </h3>
                    <p className="text-sm text-mist-1 leading-relaxed">
                      {service.description}
                    </p>
                    <div className="mt-5 pt-3 border-t border-(--line) flex items-center justify-between text-xs font-medium text-mist-2 group-hover:text-secondary transition-colors">
                      <span>Explore service</span>
                      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </div>
                  </GlassCard>
                </Link>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
          <div className="mt-10 glass rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-(--line)">
            <div>
              <p className="font-display text-lg font-semibold text-paper">
                Not sure which service fits your goals?
              </p>
              <p className="text-sm text-mist-1 mt-1">
                Get a free 15-minute website &amp; brand audit with a clear timeline and quote.
              </p>
            </div>
            <Link
              href="/contact"
              className="btn-glow inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-paper transition-all hover:bg-primary/80 shrink-0 w-full sm:w-auto"
            >
              Request Free Audit
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
