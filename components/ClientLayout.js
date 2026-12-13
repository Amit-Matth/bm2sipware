'use client';
import {useState, useEffect} from 'react';
import {usePathname} from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import ImageKitProviderWrapper from './ImageKitProviderWrapper';

export default function ClientLayout({children}){
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checkedAuth, setCheckedAuth] = useState(false);

  useEffect(() => {
    fetch('/api/users/me')
      .then(r => r.json())
      .then(d => {
        setIsLoggedIn(!!d.user);
        setCheckedAuth(true);
      })
      .catch(() => {
        setIsLoggedIn(false);
        setCheckedAuth(true);
      });
  }, [pathname]);

  const isAdmin = pathname?.startsWith('/admin');
  const isLoginPage = pathname === '/account' && checkedAuth && !isLoggedIn;

  const hideHeaderFooter = isAdmin || isLoginPage;

  return (
    <ImageKitProviderWrapper>
      {!hideHeaderFooter && <Header />}
      <main>{children}</main>
      {!hideHeaderFooter && <Footer />}
    </ImageKitProviderWrapper>
  );
}
