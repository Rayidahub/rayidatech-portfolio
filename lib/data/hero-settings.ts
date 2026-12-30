import fs from 'fs';
import path from 'path';
import { createClient } from '@/lib/supabase/server';
import type { HeroSettings } from '@/types/hero-settings';
import { defaultHeroGradientSettings, mergeHeroGradientSettings } from '@/lib/hero-gradient';

export const defaultHeroSettings: HeroSettings = {
  id: 'default',
  show_status_pill: true,
  status_pill_text: 'Available for projects',
  status_pill_link: '/contact',
  status_pill_available: true,

  primary_cta_label: 'Explore Our Solutions',
  primary_cta_link: '/services',
  secondary_cta_label: 'Start a Project',
  secondary_cta_link: '/contact',

  hero_mode: '3d',
  brand_identifier: 'RAYIDA TECH',
  headline: 'Technology That Moves Your Business Forward.',
  subheadline:
    'We help businesses transform ideas into practical digital solutions through software development, business automation, and technology consulting.',
  model_url: '/models/rayida-tech-logo.glb',
  model_filename: 'rayida-tech-logo.glb',
  model_fallback_image: null,
  show_3d_model: true,
  enable_floating: true,
  enable_mouse_interaction: true,
  enable_entrance_animation: true,
  floating_intensity: 1,
  rotation_speed: 0.4,
  model_scale: 1,
  ambient_glow_intensity: 0.6,
  is_published: true,

  show_floating_stat: true,
  floating_stat_value: '98%',
  floating_stat_label: 'Client Satisfaction',

  autoplay_enabled: true,
  autoplay_interval: 5,

  gradient: defaultHeroGradientSettings,
};

const LOCAL_SETTINGS_FILE = path.join(/*turbopackIgnore: true*/ process.cwd(), 'lib/data/hero-settings.json');

function readLocalSettings(): HeroSettings | null {
  try {
    if (fs.existsSync(LOCAL_SETTINGS_FILE)) {
      const raw = fs.readFileSync(LOCAL_SETTINGS_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed reading local hero settings:', err);
  }
  return null;
}

function writeLocalSettings(data: HeroSettings): void {
  try {
    const dir = path.dirname(LOCAL_SETTINGS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(LOCAL_SETTINGS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed writing local hero settings:', err);
  }
}

export async function getHeroSettings(): Promise<HeroSettings> {
  const local = readLocalSettings();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('hero_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    if (!error && data) {
      return {
        ...defaultHeroSettings,
        ...data,
        gradient: mergeHeroGradientSettings(data.gradient || local?.gradient),
      };
    }
  } catch {
    // Supabase query error fallback
  }

  if (local) {
    return {
      ...defaultHeroSettings,
      ...local,
      gradient: mergeHeroGradientSettings(local.gradient),
    };
  }

  writeLocalSettings(defaultHeroSettings);
  return defaultHeroSettings;
}

export async function saveHeroSettings(
  settings: HeroSettings
): Promise<{ success: boolean; error?: string }> {
  const updatedSettings: HeroSettings = {
    ...settings,
    id: 'default',
    gradient: mergeHeroGradientSettings(settings.gradient),
    updated_at: new Date().toISOString(),
  };

  writeLocalSettings(updatedSettings);

  try {
    const supabase = await createClient();
    const { error } = await supabase.from('hero_settings').upsert(updatedSettings);

    if (error) {
      console.warn('Supabase hero_settings upsert error (local JSON saved):', error.message);
      // Attempt upsert without gradient in case schema lacks the column
      const { gradient: _, ...withoutGradient } = updatedSettings;
      await supabase.from('hero_settings').upsert(withoutGradient);
    }

    return { success: true };
  } catch (err: any) {
    console.warn('Supabase hero_settings connection error (local JSON saved):', err?.message);
    return { success: true };
  }
}
