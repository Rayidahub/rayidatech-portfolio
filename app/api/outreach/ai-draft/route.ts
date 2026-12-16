import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/supabase/auth-guard';

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authenticated) {
    return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY is not configured in environment variables.' },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const businessName = String(body?.business_name || 'the business').trim();
    const category = String(body?.category || 'business').trim();
    const city = String(body?.city || 'Abuja').trim();
    const signals = Array.isArray(body?.signals)
      ? body.signals.map(String).join(', ')
      : 'Needs modern digital presence';

    const prompt = `You are Raymond Gaius, founder of Rayida Tech (rayidatech.org), a web engineering & product design studio.
Write a short, high-converting, friendly cold outreach email to "${businessName}" (a ${category} in ${city}).
Detected website gaps: ${signals}.
Keep it under 120 words, mention 1 specific gap naturally, and offer a quick 5-minute chat or free visual concept.
Return ONLY valid JSON with keys "subject" and "body".`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Gemini API request failed' },
        { status: 502 }
      );
    }

    const data = await res.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return NextResponse.json({
      subject: String(parsed?.subject || `A digital upgrade idea for ${businessName}`),
      body: String(parsed?.body || ''),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to generate AI draft' },
      { status: 500 }
    );
  }
}
