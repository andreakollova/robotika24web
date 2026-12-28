import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', padding: '40px 20px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 32 }}>
        <div>
          <Link href="/">
            <Image src="/logo-dark.png" alt="robotika24" width={180} height={36} style={{ height: 40, width: 'auto', marginBottom: 12 }} />
          </Link>
          <p style={{ fontSize: 13, color: 'var(--text-tertiary)', lineHeight: 1.6 }}>Slovenský spravodajský portál<br/>o robotike a technológiách.</p>
        </div>
        <div style={{ display: 'flex', gap: 32 }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>Kategórie</p>
            {[
              { slug: 'humanoidy', name: 'Humanoidy' },
              { slug: 'vyskum', name: 'Výskum' },
              { slug: 'technologie', name: 'Technológie' },
              { slug: 'priemysel', name: 'Priemysel' },
            ].map(c => (
              <Link key={c.slug} href={`/kategoria/${c.slug}`} style={{ display: 'block', fontSize: 13, color: 'var(--text-tertiary)', padding: '4px 0' }} className="hover:text-[#fe522d]">
                {c.name}
              </Link>
            ))}
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>Informácie</p>
            <Link href="/ochrana-sukromia" style={{ display: 'block', fontSize: 13, color: 'var(--text-tertiary)', padding: '4px 0' }}>Ochrana súkromia</Link>
            <Link href="/podmienky" style={{ display: 'block', fontSize: 13, color: 'var(--text-tertiary)', padding: '4px 0' }}>Podmienky používania</Link>
            <Link href="/kontakt" style={{ display: 'block', fontSize: 13, color: 'var(--text-tertiary)', padding: '4px 0' }}>Kontakt</Link>
          </div>
        </div>
      </div>
      <div style={{ maxWidth: 1200, margin: '24px auto 0', paddingTop: 20, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
        &copy; {new Date().getFullYear()} robotika24.sk | DRIXTON s.r.o.
      </div>
    </footer>
  );
}
