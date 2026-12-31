import './globals.css';
import Script from 'next/script';
import CartProvider from '@/components/CartProvider';
import ClientLayout from '@/components/ClientLayout';
import MetaPixel from '@/components/MetaPixel';

export const metadata = {
  metadataBase: new URL('https://sipware.bm2group.in'),
  title: {
    default: 'BM2 Sipware | New Era of Gifting',
    template: '%s | BM2 Sipware',
  },
  description: 'Not just another gift. BM2 Sipware is a new era of gifting—something personal, expressive, and made to make moments special. Discover gifts that get your vibe.',
  keywords: [
    'BM2 Sipware',
    'new era of gifting',
    'gifts that get your vibe',
    'personalized gifts online',
    'unique custom drinkware',
    'gifts for special occasions',
    'emotional and expressive gifts'
  ],
  authors: [{ name: 'BM2 Sipware' }],
  creator: 'BM2 Sipware',
  publisher: 'BM2 Sipware',
  openGraph: {
    title: 'BM2 Sipware — New Era of Gifting',
    description: 'Because every occasion deserves something special. More than just products—about emotions, connections and little things that make people smile.',
    url: 'https://sipware.bm2group.in',
    siteName: 'BM2 Sipware',
    images: [
      {
        url: 'https://ik.imagekit.io/bm2sipware/SIPWARE.png',
        width: 1200,
        height: 630,
        alt: 'BM2 Sipware — New Era of Gifting',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BM2 Sipware — New Era of Gifting',
    description: 'Find your vibe. Gift something different, simple and direct.',
    images: ['https://ik.imagekit.io/bm2sipware/SIPWARE.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.png', sizes: 'any', type: 'image/png' },
      { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#F6F6F3',
};

export default function Root({children}){
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <MetaPixel />
        <meta name="google-site-verification" content="JvD2LH2uMENiOJyV_NoXRBfK9gF6CRYuPU0QlA8eGTA" />

        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-292D0JWW31');
          `}
        </Script>

        <link rel="icon" href="/favicon.png" sizes="any" type="image/png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        <link rel="preload" as="image" href="https://ik.imagekit.io/bm2sipware/favicon.png?updatedAt=1797226787503" />
        <link rel="preload" as="image" href="https://ik.imagekit.io/bm2sipware/SIPWARE.png?updatedAt=1797350578896" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body suppressHydrationWarning>
        <CartProvider>
          <ClientLayout>{children}</ClientLayout>
        </CartProvider>
      </body>
    </html>
  );
}
