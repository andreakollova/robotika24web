import { supabase, supabaseAdmin } from '@/lib/supabase';
import type { Article } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';

export const revalidate = 300;

async function getArticle(slug: string) {
  const { data } = await supabase.from('articles').select('*, categories(*)').eq('slug', slug).eq('is_published', true).single();
  return data as Article | null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: 'Článok nenájdený' };
  return {
    title: a.title,
    description: a.excerpt?.replace(/\*\*/g, '') || '',
    openGraph: { title: a.title, images: a.image_url ? [a.image_url] : undefined, type: 'article', publishedTime: a.published_at },
  };
}

function renderBold(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  // Fire-and-forget views increment
  supabaseAdmin.from('articles').update({ views: article.views + 1 }).eq('id', article.id).then(() => {});

  const { data: related } = await supabase.from('articles').select('id, title, slug, image_url, published_at, categories(name)').eq('is_published', true).neq('id', article.id).order('published_at', { ascending: false }).limit(4);

  const cat = article.categories?.name;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 20px 80px' }}>
      {cat && (
        <Link href={`/kategoria/${article.categories?.slug}`} style={{ display: 'inline-block', background: '#fe522d', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 4, marginBottom: 16, textTransform: 'uppercase' }}>
          {cat}
        </Link>
      )}
      <h1 style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.25, marginBottom: 12 }}>{article.title}</h1>
      <p style={{ fontSize: 14, color: 'var(--text-tertiary)', marginBottom: 24 }}>
        {article.author} - {new Date(article.published_at).toLocaleDateString('sk-SK', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>

      {article.image_url && (
        <div style={{ borderRadius: 6, overflow: 'hidden', marginBottom: 8, position: 'relative', aspectRatio: '16/9' }}>
          <Image src={article.image_url} alt={article.title} fill sizes="800px" style={{ objectFit: 'cover' }} priority />
        </div>
      )}
      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 24 }}>
        Ilustračná fotografia: Robotika24
      </p>

      {article.excerpt && (
        <p style={{ fontSize: 17, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 24, fontWeight: 500, borderLeft: '3px solid #fe522d', paddingLeft: 16 }}>
          {renderBold(article.excerpt)}
        </p>
      )}

      {article.content && (
        <div style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
          {article.content.split('\n').map((line, i) => {
            if (line.startsWith('## ')) {
              const heading = line.replace('## ', '');
              const isOpinion = heading.toLowerCase().includes('autorský pohľad') || heading.toLowerCase().includes('autorsky pohlad');
              if (isOpinion) {
                return (
                  <div key={i} style={{ marginTop: 40, marginBottom: 16, padding: '20px 24px', background: 'var(--bg-tertiary)', borderLeft: '4px solid #fe522d', borderRadius: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#fe522d', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Autorský pohľad</span>
                    <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginTop: 6 }}>{heading.replace(/Autorský pohľad:\s*/i, '').replace(/Autorsky pohlad:\s*/i, '') || heading}</h2>
                  </div>
                );
              }
              return <h2 key={i} style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginTop: 32, marginBottom: 12 }}>{heading}</h2>;
            }
            const img = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
            if (img) return (
              <figure key={i} style={{ margin: '24px 0' }}>
                <img src={img[2]} alt={img[1]} style={{ width: '100%', borderRadius: 6, background: 'var(--bg-secondary)', padding: 16, maxHeight: 400, objectFit: 'contain' }} />
                {img[1] && <figcaption style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>{img[1]}</figcaption>}
              </figure>
            );
            if (line.startsWith('- ')) return <p key={i} style={{ paddingLeft: 16, marginBottom: 4 }}><span style={{ color: '#fe522d', marginRight: 8 }}>-</span>{renderBold(line.replace('- ', ''))}</p>;
            // Glossary table row: "Term    Explanation" (tab separated)
            if (line.includes('\t') && !line.startsWith('#')) {
              const [term, explanation] = line.split('\t').map(s => s.trim());
              if (term && explanation && term !== 'Pojem' && term !== 'Term') {
                return (
                  <div key={i} style={{ display: 'flex', gap: 16, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontWeight: 700, color: '#fe522d', fontSize: 13, minWidth: 140, flexShrink: 0 }}>{term}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{explanation}</span>
                  </div>
                );
              }
              if (term === 'Pojem' || term === 'Term') return null; // Skip header row
            }
            if (line.trim()) return <p key={i} style={{ marginBottom: 16 }}>{renderBold(line)}</p>;
            return null;
          })}
        </div>
      )}

      {article.source_url && (
        <div style={{ marginTop: 32, padding: 16, background: 'var(--bg-tertiary)', borderRadius: 6, fontSize: 12, color: 'var(--text-muted)' }}>
          Zdroj: <a href={article.source_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-tertiary)', textDecoration: 'underline' }}>{article.source_name}</a>
          {article.original_author && ` - ${article.original_author}`}
          {' | '}Spracovanie: {article.author}, robotika24
        </div>
      )}

      {/* Related articles */}
      {related && related.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, borderBottom: '2px solid #fe522d', paddingBottom: 8, marginBottom: 20 }}>Ďalšie články</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }} className="max-sm:grid-cols-1">
            {(related as unknown as Article[]).map(r => (
              <Link key={r.id} href={`/clanok/${r.slug}`} className="group" style={{ display: 'flex', gap: 12 }}>
                {r.image_url && (
                  <div style={{ width: 100, height: 66, borderRadius: 8, overflow: 'hidden', flexShrink: 0, position: 'relative', background: 'var(--bg-tertiary)' }}>
                    <Image src={r.image_url} alt={r.title} fill sizes="100px" style={{ objectFit: 'cover' }} />
                  </div>
                )}
                <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }} className="group-hover:text-[#fe522d] transition-colors line-clamp-3">{r.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
