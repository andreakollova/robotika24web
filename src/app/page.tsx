import { supabase } from '@/lib/supabase';
import type { Article } from '@/lib/supabase';
import NewsletterBanner from '@/components/NewsletterBanner';
import Link from 'next/link';
import Image from 'next/image';

export const revalidate = 300;

const fields = 'id, title, slug, excerpt, image_url, author, views, published_at, video_url, categories(name, slug)';

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `pred ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `pred ${hours} hod`;
  const days = Math.floor(hours / 24);
  return `pred ${days} ${days === 1 ? 'dňom' : 'dňami'}`;
}

async function getArticles() {
  const [{ data: all }, { data: popularRaw }] = await Promise.all([
    supabase.from('articles').select(fields).eq('is_published', true).order('published_at', { ascending: false }).limit(30),
    supabase.from('articles').select(fields).eq('is_published', true).order('views', { ascending: false }).limit(8),
  ]);

  const articles = (all || []) as unknown as Article[];
  const popular = (popularRaw || []) as unknown as Article[];
  return { articles, popular };
}

/* Reusable compact horizontal article row */
function CompactRow({ article }: { article: Article }) {
  return (
    <Link href={`/clanok/${article.slug}`} className="group" style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      {article.image_url && (
        <div style={{ width: 120, height: 78, borderRadius: 4, overflow: 'hidden', flexShrink: 0, position: 'relative', background: 'var(--bg-tertiary)' }}>
          <Image src={article.image_url} alt={article.title} fill sizes="120px" style={{ objectFit: 'cover' }} />
        </div>
      )}
      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {article.categories?.name && <span style={{ fontSize: 10, fontWeight: 700, color: '#fa2f01', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{article.categories.name}</span>}
        <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4, marginTop: 2 }} className="group-hover:text-[#fa2f01] transition-colors line-clamp-2">{article.title}</h3>
        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{timeAgo(article.published_at)}</p>
      </div>
    </Link>
  );
}

/* Medium vertical card */
function MediumCard({ article }: { article: Article }) {
  return (
    <Link href={`/clanok/${article.slug}`} className="group block">
      <div style={{ borderRadius: 6, overflow: 'hidden', background: 'var(--bg-tertiary)', position: 'relative', paddingBottom: '58%', marginBottom: 10 }}>
        {article.image_url && (
          <Image src={article.image_url} alt={article.title} fill sizes="(max-width:640px) 100vw, 33vw" style={{ objectFit: 'cover' }} className="group-hover:scale-105 transition-transform duration-500" />
        )}
      </div>
      {article.categories?.name && <span style={{ color: '#fa2f01', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{article.categories.name}</span>}
      <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4, marginTop: 3 }} className="group-hover:text-[#fa2f01] transition-colors line-clamp-2">{article.title}</h3>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 5 }}>{article.author} · {timeAgo(article.published_at)}</p>
    </Link>
  );
}

export default async function Home() {
  const { articles, popular } = await getArticles();

  const hero = articles[0];
  const topSide = articles.slice(1, 5);
  const usedIds = new Set([hero?.id, ...topSide.map(a => a.id)]);
  const midRow = articles.filter(a => !usedIds.has(a.id)).slice(0, 3);
  midRow.forEach(a => usedIds.add(a.id));
  const rest = articles.filter(a => !usedIds.has(a.id)).slice(0, 6);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>

      {/* === ZONE 1: Hero (big left) + 4 compact right === */}
      {hero && (
        <section style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20, marginBottom: 32 }} className="lg:grid-cols-[1.6fr_1fr]">
          {/* Big hero card */}
          <Link href={`/clanok/${hero.slug}`} className="group block relative">
            <div style={{ position: 'relative', borderRadius: 6, overflow: 'hidden', background: 'var(--bg-tertiary)', paddingBottom: '60%' }}>
              {hero.image_url && (
                <Image src={hero.image_url} alt={hero.title} fill sizes="(max-width:1024px) 100vw, 60vw" priority style={{ objectFit: 'cover' }} className="group-hover:scale-105 transition-transform duration-500" />
              )}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 40%, transparent 70%)' }} />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '24px 28px' }}>
                {hero.categories?.name && <span style={{ display: 'inline-block', background: '#fa2f01', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 3, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{hero.categories.name}</span>}
                <h2 style={{ fontSize: 26, fontWeight: 800, color: '#fff', lineHeight: 1.25, margin: 0 }}>{hero.title}</h2>
                {hero.excerpt && <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 10, lineHeight: 1.5 }} className="line-clamp-2">{hero.excerpt}</p>}
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 10 }}>{hero.author} · {timeAgo(hero.published_at)}</p>
              </div>
            </div>
          </Link>

          {/* Right: 4 compact articles */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ borderBottom: '2px solid #fa2f01', marginBottom: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-primary)', paddingBottom: 8, display: 'block' }}>Aktuálne</span>
            </div>
            {topSide.map(a => <CompactRow key={a.id} article={a} />)}
          </div>
        </section>
      )}

      {/* === ZONE 2: 3 medium cards in a row === */}
      {midRow.length > 0 && (
        <section style={{ marginBottom: 36 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }} className="sm:grid-cols-2 md:grid-cols-3">
            {midRow.map(a => <MediumCard key={a.id} article={a} />)}
          </div>
        </section>
      )}

      {/* === ZONE 3: Najnovšie + Sidebar === */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 32 }} className="lg:grid-cols-[1fr_280px]">
        <div>
          <div style={{ borderBottom: '2px solid #fa2f01', marginBottom: 20 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, paddingBottom: 8 }}>Najnovšie správy</h2>
          </div>

          {/* Alternating: 2-col cards + horizontal compact rows */}
          {rest.length > 0 && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20, marginBottom: 20 }} className="sm:grid-cols-2">
                {rest.slice(0, 2).map(a => <MediumCard key={a.id} article={a} />)}
              </div>
              {rest.slice(2, 4).map(a => <CompactRow key={a.id} article={a} />)}
              {rest.length > 4 && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20, marginTop: 20 }} className="sm:grid-cols-2">
                  {rest.slice(4).map(a => <MediumCard key={a.id} article={a} />)}
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar */}
        <aside>
          <div style={{ position: 'sticky', top: 24 }}>
            <div style={{ border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden', marginBottom: 20 }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-primary)' }}>
                Najčítanejšie
              </div>
              {popular.map((a, i) => (
                <Link key={a.id} href={`/clanok/${a.slug}`} style={{ display: 'flex', gap: 10, padding: '10px 14px', borderBottom: i < popular.length - 1 ? '1px solid var(--border)' : 'none', alignItems: 'center' }} className="group">
                  <span style={{ width: 24, height: 24, borderRadius: '50%', background: i === 0 ? '#fa2f01' : 'transparent', border: i === 0 ? 'none' : '2px solid var(--border)', fontSize: 11, fontWeight: 700, color: i === 0 ? '#fff' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} className={i > 0 ? 'group-hover:border-[#fa2f01] group-hover:text-[#fa2f01] transition-colors' : ''}>
                    {i + 1}
                  </span>
                  <h3 style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4 }} className="group-hover:text-[#fa2f01] transition-colors line-clamp-2">
                    {a.title}
                  </h3>
                </Link>
              ))}
            </div>

            {/* Newsletter mini widget */}
            <div style={{ background: 'var(--bg-tertiary)', borderRadius: 6, padding: 20, textAlign: 'center' }}>
              <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>Odoberajte novinky</p>
              <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 14 }}>Správy o robotike priamo do schránky.</p>
              <Link href="/odber" style={{ display: 'block', padding: '10px', fontSize: 13, fontWeight: 700, color: '#fff', background: '#fa2f01', borderRadius: 6 }}>
                Prihlásiť sa na odber
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <NewsletterBanner />
    </div>
  );
}
