'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const nav = [
  { name: 'Novinky', href: '/' },
  { name: 'Humanoidy', href: '/kategoria/humanoidy' },
  { name: 'Výskum', href: '/kategoria/vyskum' },
  { name: 'Technológie', href: '/kategoria/technologie' },
  { name: 'Priemysel', href: '/kategoria/priemysel' },
  { name: 'Kontakt', href: '/kontakt' },
];

export default function Header() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  }

  return (
    <header style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 80 }}>
        <Link href="/">
          <Image src={dark ? '/logo-dark.png' : '/logo.png'} alt="robotika24" width={260} height={52} style={{ height: 56, width: 'auto' }} priority />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex" style={{ alignItems: 'center', gap: 4 }}>
          {nav.map(n => (
            <Link key={n.href} href={n.href} style={{ padding: '8px 14px', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em', color: 'var(--text-primary)' }} className="hover:text-[#fa2f01] transition-colors">
              {n.name}
            </Link>
          ))}
          <button onClick={toggleTheme} style={{ marginLeft: 8, padding: 6, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }} aria-label="Téma">
            {dark ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
            : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>}
          </button>
          <Link href="/odber" style={{ marginLeft: 12, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 22px', fontSize: 13, fontWeight: 700, color: '#fff', background: '#fa2f01', borderRadius: 24 }} className="hover:opacity-90 transition-opacity">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
            Odoberať
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} style={{ padding: 6, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}>
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? <path d="M6 6l12 12M6 18L18 6"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden" style={{ borderTop: '1px solid var(--border)', padding: '8px 0' }}>
          {nav.map(n => (
            <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)} style={{ display: 'block', padding: '12px 20px', fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
              {n.name}
            </Link>
          ))}
          <div style={{ padding: '12px 20px', display: 'flex', gap: 10 }}>
            <Link href="/odber" style={{ flex: 1, textAlign: 'center', padding: '12px', fontSize: 14, fontWeight: 700, color: '#fff', background: '#fa2f01', borderRadius: 24 }}>
              Odoberať novinky
            </Link>
            <button onClick={toggleTheme} style={{ padding: '8px 16px', fontSize: 13, fontWeight: 600, background: 'var(--bg-tertiary)', border: 'none', borderRadius: 20, cursor: 'pointer', color: 'var(--text-secondary)' }}>
              {dark ? 'Svetlý režim' : 'Tmavý režim'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
