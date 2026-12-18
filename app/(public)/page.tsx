import Hero from '@/components/sections/Hero';
import TrustBar from '@/components/sections/TrustBar';
import Services from '@/components/sections/Services';
import PortfolioTeaser from '@/components/sections/PortfolioTeaser';
import ComingSoon from '@/components/sections/ComingSoon';
import Testimonials from '@/components/sections/Testimonials';
import FAQSection from '@/components/sections/FAQSection';
import FinalCTA from '@/components/sections/FinalCTA';
import { createClient } from '@/lib/supabase/server';
import { toHeroSlides, type HeroSlideRow } from '@/lib/data/hero-slides';
import { getHeroSettings } from '@/lib/data/hero-settings';

export const revalidate = 0;

export default async function Home() {
  const supabase = await createClient();
  const [rowsResult, heroSettings] = await Promise.all([
    supabase
      .from('hero_slides')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .returns<HeroSlideRow[]>(),
    getHeroSettings(),
  ]);

  const slides = toHeroSlides(rowsResult.data);

  return (
    <main>
      <Hero slides={slides} settings={heroSettings} />
      <TrustBar />
      <Services />
      <PortfolioTeaser />
      <ComingSoon />
      <Testimonials />
      <FAQSection />
      <FinalCTA />
    </main>
  );
}
