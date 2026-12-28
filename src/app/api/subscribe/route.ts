import { supabaseAdmin } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  if (!rateLimit(`sub:${ip}`, 5, 300_000)) {
    return NextResponse.json({ error: 'Privela pokusov.' }, { status: 429 });
  }

  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid' }, { status: 400 }); }

  const { email } = body;
  if (!email || !email.includes('@') || email.length > 254) {
    return NextResponse.json({ error: 'Neplatny email' }, { status: 400 });
  }

  const hash = createHash('sha256').update(email.toLowerCase().trim()).digest('hex');

  const { data: existing } = await supabaseAdmin.from('subscribers').select('id').eq('email_hash', hash).limit(1);
  if (existing && existing.length > 0) {
    return NextResponse.json({ message: 'Uz ste prihlaseny na odber.' });
  }

  const { error } = await supabaseAdmin.from('subscribers').insert({ email_hash: hash });
  if (error) return NextResponse.json({ error: 'Chyba' }, { status: 500 });

  return NextResponse.json({ message: 'Uspesne prihlaseny na odber!' });
}
