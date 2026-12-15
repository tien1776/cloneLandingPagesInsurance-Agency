import './globals.css';
import LanguageProvider from './i18n/LanguageProvider';

export const metadata = {
  title: 'NavSav — Insurance that covers your life',
  description:
    'NavSav is an independent insurance agency comparing home, auto, boat, life and business coverage across top carriers. Bundle all eight policies and pay less.',
  openGraph: {
    title: 'NavSav — We cover your home, drive, weekends and family.',
    description: 'One life, every policy. Compared across top carriers by a licensed agent near you.',
    type: 'website',
  },
  icons: {
    icon: [{ url: '/assets/favicon.svg', type: 'image/svg+xml' }],
  },
};

export const viewport = {
  themeColor: '#1E1716',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/assets/fonts/inter-tight-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* Adds the "js" class before first paint so scroll-reveal elements start hidden only when JS runs. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
