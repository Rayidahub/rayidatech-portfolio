import Link from 'next/link';
import { Check, ShieldCheck, Sparkles } from 'lucide-react';
import Container from '@/components/ui/Container';
import Section from '@/components/ui/Section';
import GlassCard from '@/components/ui/GlassCard';
import Reveal from '@/components/ui/Reveal';

const carePlans = [
  {
    name: 'Basic Care',
    badge: 'Entry-level',
    target: 'Small businesses',
    description: 'Essential routine upkeep to keep your website online, updated, and running smoothly.',
    recommended: false,
    features: [
      'Routine website updates',
      'Basic troubleshooting',
      'Monthly performance checks',
      'Basic technical support (48h response)',
    ],
  },
  {
    name: 'Business Care',
    badge: 'Recommended',
    target: 'Growing businesses',
    description: 'Proactive security, backups, and priority support so your operations never stall.',
    recommended: true,
    features: [
      'Everything in Basic Care',
      '24/7 security monitoring',
      'Regular automated backups',
      'Software & dependency updates',
      'Priority technical support (24h response)',
    ],
  },
  {
    name: 'Premium Care',
    badge: 'Advanced',
    target: 'Established businesses',
    description: 'Full-stack technical oversight, database maintenance, and dedicated assistance.',
    recommended: false,
    features: [
      'Everything in Business Care',
      'Advanced system & uptime monitoring',
      'Continuous performance optimization',
      'Database maintenance & tuning',
      'Dedicated technical assistance (same-day)',
    ],
  },
];

export default function MaintenanceCarePlans() {
  return (
    <Section className="relative overflow-hidden bg-[var(--ink-deep)] border-t border-(--line)">
      <Container size="wide" className="relative z-10">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="font-mono-tight text-xs uppercase tracking-[0.25em] text-secondary mb-3 inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Ongoing Support &amp; Retainers
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-paper mb-4">
              Monthly <span className="gradient-text">Care &amp; Support</span> Plans
            </h2>
            <p className="text-sm sm:text-base text-mist-1 leading-relaxed">
              Predictable monthly maintenance to prevent downtime, secure your systems, and keep your digital products performing at their best. Save with annual billing.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {carePlans.map((plan, index) => (
            <Reveal key={plan.name} index={index}>
              <GlassCard
                className={`p-6 sm:p-8 h-full flex flex-col relative ${
                  plan.recommended ? 'border-primary/60 shadow-lg shadow-primary/10' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="font-mono-tight text-[11px] uppercase tracking-wider text-mist-2">
                    {plan.target}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      plan.recommended
                        ? 'bg-primary/20 text-secondary border border-primary/40'
                        : 'bg-white/5 text-mist-1 border border-(--line)'
                    }`}
                  >
                    {plan.recommended && <Sparkles className="w-3 h-3" />}
                    {plan.badge}
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold text-paper mb-2">
                  {plan.name}
                </h3>
                <p className="text-sm text-mist-1 leading-relaxed mb-6">
                  {plan.description}
                </p>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-mist-1">
                      <Check className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/contact?plan=${encodeURIComponent(plan.name)}`}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-all text-center ${
                    plan.recommended
                      ? 'btn-glow bg-primary text-paper hover:bg-primary/85'
                      : 'border border-(--line) bg-white/5 text-paper hover:bg-white/10 hover:border-(--line-strong)'
                  }`}
                >
                  Select {plan.name} →
                </Link>
              </GlassCard>
            </Reveal>
          ))}
        </div>

        <p className="text-center text-xs text-mist-2 mt-8">
          Note: New feature development is scoped separately from routine maintenance. Discounted annual payment options are available on all plans.
        </p>
      </Container>
    </Section>
  );
}
