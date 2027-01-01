'use client';

import { useState } from 'react';

export default function OdberPage() {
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
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '48px 20px 80px', textAlign: 'center' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fa2f01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto' }}>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
        </svg>
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Odoberajte novinky z robotiky</h1>
      <p style={{ fontSize: 15, color: 'var(--text-tertiary)', lineHeight: 1.6, marginBottom: 32 }}>
        Prihláste sa na odber a dostávajte najzaujímavejšie správy o robotike, umelej inteligencii a technológiách priamo do vašej e-mailovej schránky.
      </p>

      {status === 'success' ? (
        <div style={{ padding: 32, background: 'var(--bg-tertiary)', borderRadius: 6 }}>
          <p style={{ fontSize: 18, fontWeight: 700, color: '#22c55e', marginBottom: 8 }}>Ďakujeme!</p>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Ste úspešne prihlásený na odber noviniek.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="vas@email.sk" required
            style={{ flex: 1, maxWidth: 300, padding: '14px 18px', fontSize: 15, border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg-secondary)', color: 'var(--text-primary)', outline: 'none' }}
          />
          <button type="submit" disabled={status === 'loading'}
            style={{ padding: '14px 28px', fontSize: 15, fontWeight: 700, color: '#fff', background: '#fa2f01', borderRadius: 6, border: 'none', cursor: 'pointer', opacity: status === 'loading' ? 0.7 : 1 }}>
            {status === 'loading' ? 'Odosiela sa...' : 'Prihlásiť sa'}
          </button>
        </form>
      )}
      {status === 'error' && <p style={{ color: '#ef4444', fontSize: 13, marginTop: 12 }}>Nastala chyba. Skúste to znova.</p>}

      <div style={{ marginTop: 48, padding: 24, background: 'var(--bg-tertiary)', borderRadius: 6, textAlign: 'left' }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Čo od nás dostanete?</h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {[
            'Najdôležitejšie správy zo sveta robotiky',
            'Novinky o humanoidných robotoch a AI',
            'Zaujímavé výskumy a technologické objavy',
            'Žiadny spam - iba hodnotný obsah',
          ].map((item, i) => (
            <li key={i} style={{ padding: '6px 0', fontSize: 14, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: '#fa2f01', fontWeight: 700 }}>-</span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
