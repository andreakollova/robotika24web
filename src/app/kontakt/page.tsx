import ContactForm from '@/components/ContactForm';

export const metadata = {
  title: 'Kontakt',
  description: 'Kontaktujte redakciu robotika24.',
};

export default function KontaktPage() {
  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '32px 20px 80px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Kontakt</h1>
      <p style={{ fontSize: 15, color: 'var(--text-tertiary)', marginBottom: 32 }}>
        Mate tip na clanok, otazku alebo zaujem o spolupracu? Napisite nam.
      </p>
      <ContactForm />
      <div style={{ marginTop: 40, color: 'var(--text-tertiary)', fontSize: 14 }}>
        <p>E-mail: <a href="mailto:studio@drixton.com" style={{ color: '#fe522d' }}>studio@drixton.com</a></p>
      </div>
    </div>
  );
}
