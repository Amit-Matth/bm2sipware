'use client';
import { useEffect } from 'react';

export default function ActiveTracker() {
  useEffect(() => {
    let sessionId = sessionStorage.getItem('bm2_session_id');
    if (!sessionId) {
      sessionId = 'sess_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      sessionStorage.setItem('bm2_session_id', sessionId);
    }

    const sendHeartbeat = () => {
      try {
        const payload = JSON.stringify({ sessionId });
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
  }, []);

  return null;
}
