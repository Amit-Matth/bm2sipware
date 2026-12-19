'use client';
import {useState, useEffect, useRef} from 'react';
import {usePathname} from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import ImageKitProviderWrapper from './ImageKitProviderWrapper';
import ActiveTracker from './ActiveTracker';
import OrderPoller from './OrderPoller';


const REVEAL_SELECTOR = [
  'section',
  '.hero > *',
  '.pd > *',
  '.two > *',
  '.ck-grid > *',
  '.grid > *',
  '.quotes > *',
  '.showcase-card',
  '.addon-card',
  '.category-card',
  '.box:not(.ac-card)',
].join(', ');

export default function ClientLayout({children}){
  const pathname = usePathname();
  const mainRef = useRef(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checkedAuth, setCheckedAuth] = useState(false);

  useEffect(() => {
    const handleFocusIn = (e) => {
      const el = e.target;
      if (!el || !['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return;

      // Do not auto-scroll on desktop/mouse devices or when the input is already visible
      const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
      if (!isTouchDevice) return;

      const rect = el.getBoundingClientRect();
      const isVisible = rect.top >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight);
      if (!isVisible) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 300);
      }
    };
    document.addEventListener('focusin', handleFocusIn);
    return () => document.removeEventListener('focusin', handleFocusIn);
  }, []);

  useEffect(() => {
    let active = true;
    const checkAuth = () => {
      fetch('/api/users/me', { cache: 'no-store' })
        .then(r => r.json())
        .then(d => {
          if (!active) return;
          setIsLoggedIn(!!d.user);
          setCheckedAuth(true);
        })
        .catch(() => {
          if (!active) return;
          setIsLoggedIn(false);
          setCheckedAuth(true);
        });
    };

    checkAuth();
    window.addEventListener('bm2-auth-change', checkAuth);
    return () => {
      active = false;
      window.removeEventListener('bm2-auth-change', checkAuth);
    };
  }, [pathname]);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const observed = new WeakSet();

    const observer =
      !reducedMotion && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  entry.target.setAttribute('data-reveal', 'in');
                  observer.unobserve(entry.target);
                }
              }
            },
            { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
          )
        : null;

    const scan = () => {
      if (!root) return;
      const targets = root.querySelectorAll(REVEAL_SELECTOR);
      const vh = window.innerHeight || 800;

      targets.forEach((el) => {
        if (observed.has(el) || el.closest('.ac-page') || el.classList.contains('om-rise')) return;
        observed.add(el);

        if (reducedMotion || !observer) {
          el.setAttribute('data-reveal', 'in');
          return;
        }

        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.94) {
          el.setAttribute('data-reveal', 'in');
        } else {
          el.setAttribute('data-reveal', 'pending');
          observer.observe(el);
        }
      });
    };

    const rafId = requestAnimationFrame(scan);
    const mut = new MutationObserver(() => scan());
    mut.observe(root, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(rafId);
      mut.disconnect();
      observer?.disconnect();
    };
  }, [pathname]);

  const isAdmin = pathname?.startsWith('/admin');
  const isAccount = pathname === '/account';

  const hideHeaderFooter = isAdmin || (isAccount && !isLoggedIn);

  return (
    <ImageKitProviderWrapper>

      <OrderPoller />
      <ActiveTracker />
      {!hideHeaderFooter && <Header />}
      <main ref={mainRef} key={pathname} className="page-transition">{children}</main>
      {!hideHeaderFooter && <Footer />}
    </ImageKitProviderWrapper>
  );
}
