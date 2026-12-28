'use client';

import { useState, useEffect } from 'react';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaQ, setCaptchaQ] = useState({ a: 0, b: 0 });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setCaptchaQ({ a: Math.floor(Math.random() * 9) + 1, b: Math.floor(Math.random() * 9) + 1 });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (parseInt(captchaAnswer) !== captchaQ.a + captchaQ.b) {
      setStatus('error');
      setFeedback('Nespravna odpoved na overenie.');
      return;
    }
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, captchaA: captchaQ.a, captchaB: captchaQ.b, captchaAnswer: parseInt(captchaAnswer) }),
      });
      const data = await res.json();
      setStatus(res.ok ? 'success' : 'error');
      setFeedback(data.message || data.error);
      if (res.ok) { setName(''); setEmail(''); setMessage(''); setCaptchaAnswer(''); }
    } catch {
      setStatus('error');
      setFeedback('Nastala chyba.');
    }
  }

  return (
    <div style={{ marginTop: 40, paddingTop: 32, borderTop: '2px solid #fe522d' }}>
      <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Napisite nam</h3>
      {status === 'success' ? (
        <p style={{ color: '#22c55e', fontSize: 14 }}>{feedback}</p>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }} className="max-sm:!grid-cols-1">
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Meno" required
            style={{ padding: '10px 14px', fontSize: 14, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', outline: 'none' }} />
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="E-mail" required
            style={{ padding: '10px 14px', fontSize: 14, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', outline: 'none' }} />
          <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Sprava" required rows={3}
            style={{ padding: '10px 14px', fontSize: 14, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', outline: 'none', gridColumn: '1 / -1', resize: 'vertical' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, gridColumn: '1 / -1' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{captchaQ.a} + {captchaQ.b} =</span>
            <input type="text" value={captchaAnswer} onChange={e => setCaptchaAnswer(e.target.value)} required
              style={{ width: 60, padding: '8px 12px', fontSize: 14, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', outline: 'none' }} />
            <button type="submit" disabled={status === 'loading'}
              style={{ marginLeft: 'auto', padding: '10px 24px', fontSize: 13, fontWeight: 700, color: '#fff', background: '#fe522d', borderRadius: 8, border: 'none', cursor: 'pointer' }}>
              {status === 'loading' ? 'Odosiela sa...' : 'Odoslat'}
            </button>
          </div>
          {status === 'error' && <p style={{ color: '#ef4444', fontSize: 13, gridColumn: '1 / -1' }}>{feedback}</p>}
        </form>
      )}
    </div>
  );
}
