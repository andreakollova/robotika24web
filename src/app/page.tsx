import { supabase } from '@/lib/supabase';
import type { Article } from '@/lib/supabase';
import ArticleCard from '@/components/ArticleCard';
import NewsletterBanner from '@/components/NewsletterBanner';
import Link from 'next/link';

export const revalidate = 300;

const fields = 'id, title, slug, excerpt, image_url, author, views, published_at, video_url, categories(name, slug)';

async function getArticles() {
  const [{ data: all }, { data: popularRaw }] = await Promise.all([
    supabase.from('articles').select(fields).eq('is_published', true).order('published_at', { ascending: false }).limit(30),
    supabase.from('articles').select(fields).eq('is_published', true).order('views', { ascending: false }).limit(5),
  ]);

  const articles = (all || []) as unknown as Article[];
  const popular = (popularRaw || []) as unknown as Article[];

  const hero = articles[0];
  const heroSide = articles[1];
  const heroIds = new Set([hero?.id, heroSide?.id]);
  const grid = articles.filter(a => !heroIds.has(a.id)).slice(0, 8);

  return { hero, heroSide, grid, popular };
}

export default async function Home() {
  const { hero, heroSide, grid, popular } = await getArticles();

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>
      {/* Hero */}
      {hero && (
        <section style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20, marginBottom: 32 }} className="md:grid-cols-2">
          <ArticleCard article={hero} hero priority />
          {heroSide && <ArticleCard article={heroSide} hero priority />}
        </section>
      )}

      {/* Main grid + sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 32 }} className="lg:grid-cols-[1fr_320px]">
        <div>
          <div style={{ borderBottom: '2px solid #fe522d', marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, paddingBottom: 8 }}>Najnovšie správy</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 28 }} className="sm:grid-cols-2">
            {grid.map(a => <ArticleCard key={a.id} article={a} />)}
          </div>
        </div>

        {/* Sidebar */}
        <aside>
          <div style={{ border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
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
