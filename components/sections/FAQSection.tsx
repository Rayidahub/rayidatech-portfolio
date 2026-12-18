'use client';

import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import Container from '@/components/ui/Container';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';

const FAQS = [
  {
    q: 'How fast do you deliver a website or digital product?',
    a: 'Most business websites and digital upgrade sprints ship in 7–14 days. Full-stack web applications and brand identity suites typically take 2–4 weeks depending on scope.',
  },
  {
    q: 'How do payments and milestones work?',
    a: 'We work on a transparent 50% kickoff / 50% handover milestone structure, with clear deliverables and a live staging link before final sign-off.',
  },
  {
    q: 'Do you offer revisions and post-launch support?',
    a: 'Yes. Every project includes structured design & build revisions plus post-launch support to ensure your team is confident managing the platform.',
  },
  {
    q: 'Can you upgrade an existing website instead of starting from scratch?',
    a: 'Absolutely. We audit your current site, fix speed/mobile/SEO bottlenecks, and modernize the UI and lead-capture flow without losing your existing brand equity.',
  },
  {
    q: 'How do we get started?',
    a: 'Send a quick brief on the Contact page or message us directly on WhatsApp—we respond within a few hours with a clear scope, timeline, and estimate.',
  },
];

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <Section className="relative">
      <Container size="narrow">
        <Reveal>
          <div className="text-center mb-10">
            <p className="font-mono-tight text-xs uppercase tracking-[0.25em] text-secondary mb-3 inline-flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              Clear Answers
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>
          </div>
        </Reveal>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="glass rounded-2xl border border-(--line) overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left cursor-pointer hover:bg-white/[0.02]"
                >
                  <span className="text-sm sm:text-base font-medium text-paper">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-secondary shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-mist-1 leading-relaxed border-t border-(--line)/50 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
