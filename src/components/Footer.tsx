import Link from 'next/link';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', padding: '40px 20px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 32 }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', marginBottom: 8 }}>robotika24.sk</p>
          <p style={{ fontSize: 13, color: 'var(--text-tertiary)', lineHeight: 1.6 }}>Slovensky spravodajsky portal<br/>o robotike a technologiach.</p>
        </div>
        <div style={{ display: 'flex', gap: 32 }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>Kategorie</p>
            {['humanoidy', 'vyskum', 'technologie', 'priemysel'].map(s => (
              <Link key={s} href={`/kategoria/${s}`} style={{ display: 'block', fontSize: 13, color: 'var(--text-tertiary)', padding: '4px 0' }} className="hover:text-[#fe522d]">
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Link>
            ))}
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>Info</p>
            <Link href="/ochrana-sukromia" style={{ display: 'block', fontSize: 13, color: 'var(--text-tertiary)', padding: '4px 0' }}>Ochrana sukromia</Link>
            <Link href="/podmienky" style={{ display: 'block', fontSize: 13, color: 'var(--text-tertiary)', padding: '4px 0' }}>Podmienky</Link>
          </div>
        </div>
      </div>
      <div style={{ maxWidth: 1200, margin: '24px auto 0', paddingTop: 20, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
        &copy; {new Date().getFullYear()} robotika24.sk | DRIXTON s.r.o.
      </div>
    </footer>
  );
}
