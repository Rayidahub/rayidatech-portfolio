import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/supabase/auth-guard';

export interface OsmProspectLead {
  id: string;
  business_name: string;
  category: string;
  city: string;
  website: string;
  phone: string;
  email: string;
  signals: string[];
  score: number;
}

async function profileWebsiteSignals(websiteUrl: string): Promise<string[]> {
  if (!websiteUrl) {
    return ['No Website'];
  }

  const signals: string[] = [];
  if (!websiteUrl.startsWith('https://')) {
    signals.push('No HTTPS / SSL');
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(websiteUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'RayidaTech-SignalProfiler/1.0' },
    });
    clearTimeout(timer);

    if (!res.ok) {
      signals.push('Website Error / Down');
      return signals;
    }

    const html = (await res.text()).slice(0, 60000).toLowerCase();
    if (!html.includes('book') && !html.includes('appointment') && !html.includes('calendly')) {
      signals.push('No Online Booking');
    }
    if (!html.includes('meta name="description"') && !html.includes("meta name='description'")) {
      signals.push('Missing SEO Meta');
    }
  } catch {
    signals.push('Slow or Unreachable Site');
  }

  return signals;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authenticated) {
    return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 });
  }

  const city = (req.nextUrl.searchParams.get('city') || 'Abuja').trim();
  const amenity = (req.nextUrl.searchParams.get('category') || 'restaurant').trim();

  const overpassQuery = `
    [out:json][timeout:15];
    area["name"="${city.replace(/"/g, '')}"]->.searchArea;
    (
      node["amenity"="${amenity.replace(/"/g, '')}"]["name"](area.searchArea);
      way["amenity"="${amenity.replace(/"/g, '')}"]["name"](area.searchArea);
    );
    out center 15;
  `;

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(overpassQuery)}`,
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'OpenStreetMap Overpass API unavailable', prospects: [] },
        { status: 502 }
      );
    }

    const json = await res.json();
    const elements = Array.isArray(json?.elements) ? json.elements.slice(0, 12) : [];

    const prospects: OsmProspectLead[] = await Promise.all(
      elements.map(async (el: Record<string, unknown>) => {
        const tags = (el.tags as Record<string, string>) || {};
        const website = tags.website || tags['contact:website'] || '';
        const signals = await profileWebsiteSignals(website);
        const score = Math.min(100, 40 + signals.length * 20);

        return {
          id: `osm-${el.type}-${el.id}`,
          business_name: tags.name || 'Unnamed Business',
          category: amenity,
          city,
          website,
          phone: tags.phone || tags['contact:phone'] || '',
          email: tags.email || tags['contact:email'] || '',
          signals,
          score,
        };
      })
    );

    prospects.sort((a, b) => b.score - a.score);

    return NextResponse.json({
      prospects,
      total: prospects.length,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : 'Discovery failed',
        prospects: [],
      },
      { status: 500 }
    );
  }
}
