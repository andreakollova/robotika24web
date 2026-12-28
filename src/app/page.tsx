import { supabase } from '@/lib/supabase';
import type { Article } from '@/lib/supabase';
import ArticleCard from '@/components/ArticleCard';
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
    supabase.from('articles').select(fields).eq('is_published', true).order('views', { ascending: false }).limit(5),
  ]);

  const articles = (all || []) as unknown as Article[];
  const popular = (popularRaw || []) as unknown as Article[];

  const hero = articles[0];
  const sub = articles.slice(1, 4);
  const heroIds = new Set([hero?.id, ...sub.map(a => a.id)]);
  const grid = articles.filter(a => !heroIds.has(a.id)).slice(0, 6);

  return { hero, sub, grid, popular };
}

export default async function Home() {
  const { hero, sub, grid, popular } = await getArticles();

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>
      {/* Hero: 1 big left + 3 small stacked right */}
      {hero && (
        <section style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16, marginBottom: 32 }} className="lg:grid-cols-[2fr_1fr]">
          <ArticleCard article={hero} hero priority />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {sub.map(a => (
              <Link key={a.id} href={`/clanok/${a.slug}`} className="group" style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                {a.image_url && (
                  <div style={{ width: 110, height: 72, borderRadius: 4, overflow: 'hidden', flexShrink: 0, position: 'relative', background: 'var(--bg-tertiary)' }}>
                    <Image src={a.image_url} alt={a.title} fill sizes="110px" style={{ objectFit: 'cover' }} />
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  {a.categories?.name && <span style={{ fontSize: 10, fontWeight: 700, color: '#fe522d', textTransform: 'uppercase' }}>{a.categories.name}</span>}
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.35, marginTop: 2 }} className="group-hover:text-[#fe522d] transition-colors line-clamp-2">{a.title}</h3>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{timeAgo(a.published_at)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Main grid + sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 32 }} className="lg:grid-cols-[1fr_300px]">
        <div>
          <div style={{ borderBottom: '2px solid #fe522d', marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, paddingBottom: 8 }}>Najnovšie správy</h2>
          </div>
          {/* First row: 1 big + 2 small side by side */}
          {grid.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20, marginBottom: 24 }} className="md:grid-cols-[1.2fr_1fr]">
              <ArticleCard article={grid[0]} />
              {grid.length > 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {grid.slice(1, 3).map(a => (
                    <Link key={a.id} href={`/clanok/${a.slug}`} className="group" style={{ display: 'flex', gap: 12 }}>
                      {a.image_url && (
                        <div style={{ width: 100, height: 66, borderRadius: 4, overflow: 'hidden', flexShrink: 0, position: 'relative', background: 'var(--bg-tertiary)' }}>
                          <Image src={a.image_url} alt={a.title} fill sizes="100px" style={{ objectFit: 'cover' }} />
                        </div>
                      )}
                      <div>
                        <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.35 }} className="group-hover:text-[#fe522d] transition-colors line-clamp-3">{a.title}</h3>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{timeAgo(a.published_at)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
          {/* Remaining in 3-col grid */}
          {grid.length > 3 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }} className="sm:grid-cols-2 md:grid-cols-3">
              {grid.slice(3).map(a => <ArticleCard key={a.id} article={a} />)}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside>
          <div style={{ border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden', position: 'sticky', top: 24 }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
              Najčítanejšie
            </div>
            {popular.map((a, i) => (
              <Link key={a.id} href={`/clanok/${a.slug}`} style={{ display: 'flex', gap: 12, padding: '12px 16px', borderBottom: i < popular.length - 1 ? '1px solid var(--border)' : 'none', alignItems: 'flex-start' }} className="group">
                <span style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid var(--border)', fontSize: 13, fontWeight: 700, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} className="group-hover:border-[#fe522d] group-hover:text-[#fe522d] transition-colors">
                  {i + 1}
                </span>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }} className="group-hover:text-[#fe522d] transition-colors line-clamp-3">
                  {a.title}
                </h3>
              </Link>
            ))}
          </div>
        </aside>
      </div>

      <NewsletterBanner />
    </div>
  );
}
