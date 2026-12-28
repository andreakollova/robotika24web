import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: 'robotika24.sk - Spravy zo sveta robotiky',
    template: '%s | robotika24.sk',
  },
  description: 'Denne prinasame najnovsie spravy o robotike, humanoidnych robotoch, priemyselnej automatizacii a umelej inteligencii.',
  metadataBase: new URL('https://robotika24.sk'),
  openGraph: {
    type: 'website',
    locale: 'sk_SK',
    siteName: 'robotika24',
  },
  icons: {
    icon: '/favicon-32.png',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sk">
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}})()` }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
