import './globals.css';
import CartProvider from '@/components/CartProvider';
import ClientLayout from '@/components/ClientLayout';

export const metadata = {
  title: 'BM2 Sipware | A New Era of Gifting',
  description: 'A New Era of Gifting — Premium original art mugs, insulated bottles, and custom print drinkware delivered across India.',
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
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.png" sizes="any" type="image/png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        <link rel="preload" as="image" href="https://ik.imagekit.io/bm2sipware/favicon.png?updatedAt=1797226787503" />
        <link rel="preload" as="image" href="https://ik.imagekit.io/bm2sipware/SIPWARE.png?updatedAt=1797350578896" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body>
        <CartProvider>
          <ClientLayout>{children}</ClientLayout>
        </CartProvider>
      </body>
    </html>
  );
}
