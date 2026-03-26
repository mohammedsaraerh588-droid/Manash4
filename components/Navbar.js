import { useState } from 'react';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';

export default function Navbar({ onMenuToggle }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [showProfile, setShowProfile] = useState(false);

  const navLinks = [
    { label: 'الرئيسية', href: '/' },
    { label: 'دوراتي', href: '/courses' },
    { label: 'لوحة التحكم', href: '/dashboard' },
  ];

  const userInitial = session?.user?.name ? session.user.name.charAt(0).toUpperCase() : 'U';
  const userRoleLabel = session?.user?.role === 'INSTRUCTOR' ? 'المدرس / المحاضر' : session?.user?.role === 'ADMIN' ? 'مدير النظام' : 'طالب علم';

  return (
    <div className="app-topbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-bg-surface)', padding: '0 40px', height: '80px', borderBottom: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <button className={styles.menuBtn} onClick={onMenuToggle} aria-label="Toggle menu" style={{ display: 'md:none' }}>
          <span></span><span></span><span></span>
        </button>
        
        {/* Desktop Navigation Links */}
        <nav style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {navLinks.map((link) => (
            <Link 
              key={link.href} 
              href={link.href}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                textDecoration: 'none',
                color: pathname === link.href ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                fontWeight: pathname === link.href ? 800 : 600,
                backgroundColor: pathname === link.href ? 'rgba(2, 132, 199, 0.1)' : 'transparent',
                transition: 'all 0.2s ease'
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className={styles.actions} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div className={styles.profileWrap} style={{ position: 'relative' }}>
          <button 
            className={styles.profileBtn} 
            onClick={() => setShowProfile(!showProfile)}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: '8px' }}
          >
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem' }}>
              {userInitial}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'right' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-main)' }}>{session?.user?.name || 'مستخدم'}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{userRoleLabel}</span>
            </div>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginRight: '4px' }}>▼</span>
          </button>
          
          {showProfile && (
            <div 
              style={{ position: 'absolute', top: '100%', left: 0, marginTop: '8px', width: '220px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', padding: '8px', zIndex: 50, display: 'flex', flexDirection: 'column', gap: '4px' }}
            >
              <Link href="/dashboard" className="dropdown-item" onClick={() => setShowProfile(false)} style={{ padding: '10px 16px', color: 'var(--color-text-main)', textDecoration: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📊</span> لوحة التحكم
              </Link>
              <Link href="/dashboard/profile" className="dropdown-item" onClick={() => setShowProfile(false)} style={{ padding: '10px 16px', color: 'var(--color-text-main)', textDecoration: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>👤</span> الملف الشخصي
              </Link>
              
              {(session?.user?.role === 'INSTRUCTOR' || session?.user?.role === 'ADMIN') && (
                <Link href="/dashboard/instructor" className="dropdown-item" onClick={() => setShowProfile(false)} style={{ padding: '10px 16px', color: 'var(--color-text-main)', textDecoration: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>👨‍🏫</span> لوحة المدرب
                </Link>
              )}
              
              {session?.user?.role === 'ADMIN' && (
                <Link href="/admin" className="dropdown-item" onClick={() => setShowProfile(false)} style={{ padding: '10px 16px', color: 'var(--color-text-main)', textDecoration: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>⚡</span> الإدارة
                </Link>
              )}
              
              <div style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '4px 0' }}></div>
              <button 
                onClick={() => signOut()}
                className="dropdown-item" 
                style={{ width: '100%', border: 'none', background: 'none', textAlign: 'right', cursor: 'pointer', padding: '10px 16px', color: '#e11d48', textDecoration: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <span>🚪</span> تسجيل الخروج
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
