'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, Code2, MessageCircle } from 'lucide-react';
import Container from '@/components/ui/Container';
import type { HeroSlide } from '@/lib/data/hero-slides';
import type { HeroSettings } from '@/types/hero-settings';

const Hero3DCanvas = dynamic(() => import('@/components/sections/Hero3DCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[320px] sm:h-[400px] lg:h-[500px] flex items-center justify-center">
      <div className="w-40 h-40 rounded-full bg-primary/10 blur-2xl animate-pulse" />
    </div>
  ),
});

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
  const show3D = settings?.show_3d_model !== false;

  return (
    <section className="relative overflow-hidden bg-[var(--ink-deep)] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 border-b border-(--line)">
      {/* Restrained ambient background depth */}
      <div
        className="pointer-events-none absolute -top-32 -left-32 w-[38rem] h-[38rem] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(128, 0, 255, 0.35) 0%, transparent 65%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-32 w-[38rem] h-[38rem] rounded-full opacity-15 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 209, 255, 0.3) 0%, transparent 65%)',
        }}
        aria-hidden="true"
      />

      <Container size="wide" className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Brand Introduction */}
          <div className="lg:col-span-6 space-y-6">
            <p className="font-mono-tight text-xs uppercase tracking-[0.28em] text-secondary">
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
                className="btn-glow inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-7 py-3.5 text-sm font-semibold text-paper transition-all hover:bg-primary/85 text-center"
              >
                {primaryLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href={secondaryLink}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-(--line) bg-white/5 px-7 py-3.5 text-sm font-semibold text-paper transition-all hover:bg-white/10 hover:border-(--line-strong) text-center"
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
              <span aria-hidden="true" className="text-(--line-strong)">•</span>
              <a
                href="https://wa.link/tlezg8"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-secondary transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Column: 3D Logo Experience */}
          <div className="lg:col-span-6">
            {show3D ? (
              <Hero3DCanvas
                modelUrl={settings?.model_url || '/models/rayida-tech-logo.glb'}
                fallbackImage={settings?.model_fallback_image}
                enableFloating={settings?.enable_floating ?? true}
                enableMouseInteraction={settings?.enable_mouse_interaction ?? true}
                enableEntranceAnimation={settings?.enable_entrance_animation ?? true}
                floatingIntensity={settings?.floating_intensity ?? 1}
                rotationSpeed={settings?.rotation_speed ?? 0.4}
                modelScale={settings?.model_scale ?? 1}
                ambientGlowIntensity={settings?.ambient_glow_intensity ?? 0.6}
              />
            ) : settings?.model_fallback_image ? (
              <div className="w-full h-[320px] sm:h-[400px] lg:h-[500px] flex items-center justify-center">
                <img
                  src={settings.model_fallback_image}
                  alt={brandIdentifier}
                  className="max-h-[80%] max-w-[80%] object-contain"
                />
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
