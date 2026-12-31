'use client';

import Link from 'next/link';
import { ArrowRight, Code2, MessageCircle } from 'lucide-react';
import Container from '@/components/ui/Container';
import type { HeroSlide } from '@/lib/data/hero-slides';
import type { HeroSettings } from '@/types/hero-settings';

// Glow artwork: only suits the dark theme
const DARK_LOGO = '/img/rayida-logo-swirl-transparent.gif';
// Navy lettering with soft transparent edges, made for the white hero
const LIGHT_LOGO = '/img/rayida-logo-light';

interface HeroProps {
  slides?: HeroSlide[];
  settings?: HeroSettings;
}

export default function Hero({ settings }: HeroProps) {
  const brandIdentifier = settings?.brand_identifier || 'RAYIDA TECH';
  const headline =
    settings?.headline || 'Technology That Moves Your Business Forward.';
  const subheadline =
    settings?.subheadline ||
    'We help businesses transform ideas into practical digital solutions through software development, business automation, and technology consulting.';
  const primaryLabel = settings?.primary_cta_label || 'Explore Our Solutions';
  const primaryLink = settings?.primary_cta_link || '/services';
  const secondaryLabel = settings?.secondary_cta_label || 'Start a Project';
  const secondaryLink = settings?.secondary_cta_link || '/contact';
  // An image set in Admin → Hero Settings replaces the logo in both themes
  const customImage =
    settings?.model_fallback_image && settings.model_fallback_image !== DARK_LOGO
      ? settings.model_fallback_image
      : null;

  return (
    <section className="relative overflow-hidden bg-[var(--ink-deep)] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
      <Container size="wide" className="relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Brand Introduction */}
          <div className="md:col-span-6 space-y-6">
            <p className="font-mono-tight text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {brandIdentifier}
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-paper leading-[1.08]">
              {headline}
            </h1>

            <p className="text-base sm:text-lg text-mist-1 leading-relaxed max-w-xl">
              {subheadline}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <Link
                href={primaryLink}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary/90 text-center"
              >
                {primaryLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href={secondaryLink}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--ink)] px-7 py-3.5 text-sm font-semibold text-paper transition-all hover:bg-black/5 text-center"
              >
                {secondaryLabel}
              </Link>
            </div>

            <div className="flex items-center gap-4 pt-2 text-xs text-mist-2">
              <a
                href="https://github.com/Rayidahub"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-paper transition-colors"
              >
                <Code2 className="w-4 h-4" />
                <span>GitHub</span>
              </a>
              <span aria-hidden="true" className="text-mist-2/40">•</span>
              <a
                href="https://wa.link/tlezg8"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Column: Hero Visual */}
          <div className="md:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-[560px] flex items-center justify-center">
              {customImage ? (
                <img
                  src={customImage}
                  alt="Rayida Tech Visual"
                  className="w-full h-auto object-contain"
                />
              ) : (
                <>
                  {/* CSS shows one per theme; lazy loading stops the hidden one downloading */}
                  <picture className="logo-light w-full">
                    <source
                      media="(prefers-reduced-motion: reduce)"
                      srcSet={`${LIGHT_LOGO}-still.webp`}
                      type="image/webp"
                    />
                    <source srcSet={`${LIGHT_LOGO}.avif`} type="image/avif" />
                    <img
                      src={`${LIGHT_LOGO}.webp`}
                      alt="Rayida Tech: Learn Connect & Earn"
                      width={1120}
                      height={700}
                      loading="lazy"
                      className="w-full h-auto object-contain"
                    />
                  </picture>
                  <img
                    src={DARK_LOGO}
                    alt="Rayida Tech: Learn Connect & Earn"
                    width={640}
                    height={360}
                    loading="lazy"
                    className="logo-dark w-full h-auto object-contain"
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
