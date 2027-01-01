import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

const IG_TOKEN = process.env.IG_ACCESS_TOKEN || '';
const IG_ACCOUNT = process.env.IG_BUSINESS_ACCOUNT || '';
const PUBLISH_SECRET = process.env.IG_PUBLISH_SECRET || '';
const GRAPH_API = 'https://graph.facebook.com/v21.0';

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function htmlPage(message: string, success: boolean) {
  const color = success ? '#166534' : '#dc2626';
  const bg = success ? '#f0fdf4' : '#fef2f2';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>robotika24 IG</title>
<style>body{font-family:-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f9fafb}
.card{background:${bg};border:2px solid ${color};border-radius:12px;padding:32px;max-width:500px;text-align:center;color:${color}}</style></head>
<body><div class="card"><h2>${success ? '&#9989;' : '&#10060;'}</h2><p>${escapeHtml(message)}</p></div></body></html>`;
}

function buildCaption(title: string, excerpt: string | null, categorySlug: string | null, slug: string): string {
  const lines = [
    title,
    '',
    excerpt ? excerpt.replace(/\*\*/g, '') : '',
    '',
    `Celý článok: robotika24.sk/clanok/${slug}`,
    '',
    '#robotika24 #robotika #roboty #technologie #slovensko #ai #umelainteligencia',
  ];

  if (categorySlug) {
    const catHashtags: Record<string, string> = {
      humanoidy: '#humanoidnerobot #humanoid',
      vyskum: '#vyskum #veda #science',
      technologie: '#technologie #tech #inovacie',
      priemysel: '#priemysel #automatizacia #industry',
    };
    if (catHashtags[categorySlug]) lines[6] += ' ' + catHashtags[categorySlug];
  }

  return lines.filter(l => l !== undefined).join('\n');
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug');
  const token = req.nextUrl.searchParams.get('token');
  const mode = req.nextUrl.searchParams.get('mode') || 'single'; // single | carousel | story

  // Auth
  if (!PUBLISH_SECRET || token !== PUBLISH_SECRET) {
    return new NextResponse(htmlPage('Neplatný token.', false), { headers: { 'Content-Type': 'text/html' } });
  }
  if (!slug) {
    return new NextResponse(htmlPage('Chýba slug článku.', false), { headers: { 'Content-Type': 'text/html' } });
  }
  if (!IG_TOKEN || !IG_ACCOUNT) {
    return new NextResponse(htmlPage('Instagram credentials nie sú nastavené.', false), { headers: { 'Content-Type': 'text/html' } });
  }

  // Get article
  const { data: article } = await supabaseAdmin
    .from('articles')
    .select('title, slug, excerpt, image_url, ig_post_id, categories(slug, name)')
    .eq('slug', slug)
    .single();

  if (!article) {
    return new NextResponse(htmlPage('Článok nebol nájdený.', false), { headers: { 'Content-Type': 'text/html' } });
  }
  if (article.ig_post_id) {
    return new NextResponse(htmlPage(`Článok už bol publikovaný na IG (ID: ${article.ig_post_id}).`, false), { headers: { 'Content-Type': 'text/html' } });
  }
  if (!article.image_url) {
    return new NextResponse(htmlPage('Článok nemá obrázok.', false), { headers: { 'Content-Type': 'text/html' } });
  }

  const catSlug = (article as any).categories?.slug || null;
  const caption = buildCaption(article.title, article.excerpt, catSlug, article.slug);

  try {
    if (mode === 'story') {
      // Publish as story
      const contRes = await fetch(`${GRAPH_API}/${IG_ACCOUNT}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url: article.image_url, media_type: 'STORIES', access_token: IG_TOKEN }),
      });
      const contData = await contRes.json();
      if (contData.error) throw new Error(contData.error.message);

      await new Promise(r => setTimeout(r, 5000));

      const pubRes = await fetch(`${GRAPH_API}/${IG_ACCOUNT}/media_publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creation_id: contData.id, access_token: IG_TOKEN }),
      });
      const pubData = await pubRes.json();
      if (pubData.error) throw new Error(pubData.error.message);

      return new NextResponse(htmlPage(`Story publikované! ID: ${pubData.id}`, true), { headers: { 'Content-Type': 'text/html' } });
    }

    // Default: single image post
    const contRes = await fetch(`${GRAPH_API}/${IG_ACCOUNT}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_url: article.image_url, caption, access_token: IG_TOKEN }),
    });
    const contData = await contRes.json();
    if (contData.error) throw new Error(contData.error.message);

    await new Promise(r => setTimeout(r, 8000));

    const pubRes = await fetch(`${GRAPH_API}/${IG_ACCOUNT}/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creation_id: contData.id, access_token: IG_TOKEN }),
    });
    const pubData = await pubRes.json();
    if (pubData.error) throw new Error(pubData.error.message);

    // Save IG post ID
    await supabaseAdmin.from('articles').update({ ig_post_id: pubData.id }).eq('slug', slug);

    return new NextResponse(
      htmlPage(`Článok "${article.title}" publikovaný na Instagram! Post ID: ${pubData.id}`, true),
      { headers: { 'Content-Type': 'text/html' } }
    );
  } catch (err: any) {
    return new NextResponse(
      htmlPage(`Chyba: ${err.message}`, false),
      { headers: { 'Content-Type': 'text/html' } }
    );
  }
}
