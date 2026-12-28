import Link from 'next/link';
import Image from 'next/image';
import type { Article } from '@/lib/supabase';

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `pred ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `pred ${hours} hod`;
  const days = Math.floor(hours / 24);
  return `pred ${days} ${days === 1 ? 'dnom' : 'dnami'}`;
}

export default function ArticleCard({ article, hero = false, priority = false }: { article: Article; hero?: boolean; priority?: boolean }) {
  const cat = article.categories?.name;

  if (hero) {
    return (
      <Link href={`/clanok/${article.slug}`} className="group block relative">
        <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: 'var(--bg-tertiary)', paddingBottom: '56%' }}>
          {article.image_url && (
            <Image src={article.image_url} alt={article.title} fill sizes="(max-width:768px) 100vw, 50vw" priority={priority} style={{ objectFit: 'cover' }} className="group-hover:scale-105 transition-transform duration-500" />
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent 60%)' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 24 }}>
            {cat && <span style={{ display: 'inline-block', background: '#fe522d', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 3, marginBottom: 8, textTransform: 'uppercase' }}>{cat}</span>}
            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff', lineHeight: 1.3, margin: 0 }}>{article.title}</h2>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 8 }}>{article.author} | {timeAgo(article.published_at)}</p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/clanok/${article.slug}`} className="group block">
      <div style={{ borderRadius: 10, overflow: 'hidden', background: 'var(--bg-tertiary)', position: 'relative', paddingBottom: '56%', marginBottom: 12 }}>
        {article.image_url && (
          <Image src={article.image_url} alt={article.title} fill sizes="(max-width:640px) 100vw, 50vw" style={{ objectFit: 'cover' }} className="group-hover:scale-105 transition-transform duration-500" />
        )}
      </div>
      {cat && <span style={{ color: '#fe522d', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>{cat}</span>}
      <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4, marginTop: 4 }} className="group-hover:text-[#fe522d] transition-colors line-clamp-3">{article.title}</h3>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>{article.author} | {timeAgo(article.published_at)}</p>
    </Link>
  );
}
