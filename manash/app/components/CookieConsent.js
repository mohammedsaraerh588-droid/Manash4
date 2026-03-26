'use client';

import { useEffect, useState } from 'react';

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('cookie_consent', 'accepted');
    localStorage.setItem('consent_date', new Date().toISOString());
    setShowBanner(false);
  };

  const rejectCookies = () => {
    localStorage.setItem('cookie_consent', 'rejected');
    setShowBanner(false);
  };

  if (!showBanner) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'var(--color-bg-surface)',
      borderTop: '1px solid var(--color-border)',
      padding: '20px',
      boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
      zIndex: 1000,
    }}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '16px', 
        justifyContent: 'space-between', 
        flexWrap: 'wrap',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <p style={{ flex: 1, minWidth: '280px', margin: 0, fontSize: '0.9rem' }}>
          نستخدم ملفات تعريف الارتباط لتحسين تجربتك على منصة مناش. 
          <a href="/privacy" style={{ color: 'var(--color-primary)', marginRight: '8px' }}>اعرف المزيد</a>
        </p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={rejectCookies} className="btn btn-ghost" style={{ padding: '8px 16px' }}>
            رفض
          </button>
          <button onClick={acceptCookies} className="btn btn-primary" style={{ padding: '8px 16px' }}>
            قبول
          </button>
        </div>
      </div>
    </div>
  );
}
