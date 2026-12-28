import { NextRequest, NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  if (!rateLimit(`contact:${ip}`, 3, 300_000)) {
    return NextResponse.json({ error: 'Privela pokusov.' }, { status: 429 });
  }

  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid' }, { status: 400 }); }

  const { name, email, message, captchaA, captchaB, captchaAnswer } = body;

  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Vyplnte vsetky polia.' }, { status: 400 });
  }

  if (typeof captchaA !== 'number' || typeof captchaB !== 'number' || captchaA + captchaB !== captchaAnswer) {
    return NextResponse.json({ error: 'Nespravna captcha.' }, { status: 400 });
  }

  // TODO: Send to Slack or email when configured
  console.log('Contact form:', { name, email, message: message.slice(0, 100) });

  return NextResponse.json({ message: 'Sprava bola odoslana. Dakujeme!' });
}
