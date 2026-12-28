import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  if (!rateLimit(`track:${ip}`, 30, 60_000)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const today = new Date().toISOString().split('T')[0];
  const { data } = await supabaseAdmin.from('daily_views').select('count').eq('date', today).single();

  if (data) {
    await supabaseAdmin.from('daily_views').update({ count: data.count + 1 }).eq('date', today);
  } else {
    await supabaseAdmin.from('daily_views').insert({ date: today, count: 1 });
  }

  return NextResponse.json({ ok: true });
}
