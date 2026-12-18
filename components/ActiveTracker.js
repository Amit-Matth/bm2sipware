'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function ActiveTracker() {
  const pathname = usePathname();

  useEffect(() => {
    let sessionId = sessionStorage.getItem('bm2_session_id');
    if (!sessionId) {
      sessionId = 'sess_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      sessionStorage.setItem('bm2_session_id', sessionId);
    }

    const sendHeartbeat = async () => {
      try {
        let userInfo = {};
        try {
          const res = await fetch('/api/users/me', { cache: 'no-store' });
          const data = await res.json();
          if (data && data.user) {
            userInfo = {
              name: data.user.name || data.user.fullName || 'User',
              email: data.user.email || ''
            };
          }
        } catch (e) {}

        const payload = JSON.stringify({
          sessionId,
          path: window.location.pathname,
          ...userInfo
        });

        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/active-track', payload);
        } else {
          fetch('/api/active-track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
          }).catch(() => {});
        }
      } catch (e) {
        // ignore
      }
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 20000);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        sendHeartbeat();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [pathname]);

  return null;
}
