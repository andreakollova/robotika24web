'use client';

import { useState } from 'react';

export default function NewsletterBanner() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setStatus(res.ok ? 'success' : 'error');
      if (res.ok) setEmail('');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section style={{ background: '#0c1a26', padding: '48px 20px', marginTop: 32 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 32, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>Nepremeskajte ziadnu novinku</h2>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 8 }}>Dostanete najzaujimavejsie spravy o robotike priamo do schranky.</p>
        </div>
        <div>
          {status === 'success' ? (
            <p style={{ color: '#22c55e', fontWeight: 600 }}>Dakujeme! Ste prihlaseny na odber.</p>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10 }}>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="vas@email.sk" required
                style={{ width: 220, padding: '12px 18px', fontSize: 14, border: '1px solid rgba(255,255,255,0.2)', borderRadius: 24, background: 'rgba(255,255,255,0.08)', color: '#fff', outline: 'none' }}
              />
              <button type="submit" disabled={status === 'loading'}
                style={{ padding: '12px 24px', fontSize: 14, fontWeight: 700, color: '#fff', background: '#cb1e26', borderRadius: 24, border: 'none', cursor: 'pointer', opacity: status === 'loading' ? 0.7 : 1 }}>
                {status === 'loading' ? 'Odosiela sa...' : 'Odoberaj'}
              </button>
            </form>
          )}
          {status === 'error' && <p style={{ color: '#ef4444', fontSize: 12, marginTop: 6 }}>Nastala chyba.</p>}
        </div>
      </div>
    </section>
  );
}
