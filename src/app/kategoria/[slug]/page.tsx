import { supabase } from '@/lib/supabase';
import type { Article } from '@/lib/supabase';
import ArticleCard from '@/components/ArticleCard';
import type { Metadata } from 'next';

export const revalidate = 300;

const categoryNames: Record<string, string> = {
  humanoidy: 'Humanoidy', vyskum: 'Výskum', technologie: 'Technológie', priemysel: 'Priemysel',
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const name = categoryNames[slug] || slug;
  return { title: name, description: `Články v kategórii ${name} na robotika24.sk` };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const name = categoryNames[slug] || slug;

  const { data: category } = await supabase.from('categories').select('id').eq('slug', slug).single();
  if (!category) return <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 20px' }}>Kategória nenájdená.</div>;

  const { data } = await supabase.from('articles').select('*, categories(name, slug)').eq('is_published', true).eq('category_id', category.id).order('published_at', { ascending: false }).limit(30);
  const articles = (data || []) as unknown as Article[];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px 80px' }}>
      <div style={{ borderBottom: '2px solid #fa2f01', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, paddingBottom: 8 }}>{name}</h1>
      </div>
      {articles.length === 0 ? (
        <p style={{ color: 'var(--text-tertiary)' }}>V tejto kategórii zatiaľ nie sú žiadne články.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 28 }} className="sm:grid-cols-2 lg:grid-cols-3">
          {articles.map(a => <ArticleCard key={a.id} article={a} />)}
        </div>
      )}
    </div>
  );
}
