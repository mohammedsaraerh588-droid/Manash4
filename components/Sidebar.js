'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Sidebar.module.css';



export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();
  

  return (
    <>
      {isOpen && <div className={styles.overlay} onClick={onClose} />}
      <aside className={`app-sidebar ${styles.sidebar} ${isOpen ? 'open' : ''}`}>
        <div className={styles.logo} style={{ padding: '24px 16px', borderBottom: '1px solid var(--color-border)', marginBottom: '16px' }}>
          <Link href="/" onClick={onClose} style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0284c7' }}>النصيحة<span style={{ color: '#10b981', fontSize: '1rem' }}> الطبية</span></div>
          </Link>
        </div>

        <nav className={styles.nav}>
          <div className={styles.navSection}>
            {/* The main menu list has been removed per user request */}
          </div>

        </nav>

        {/* Bottom Menu */}
        <div style={{ marginTop: 'auto', paddingTop: '24px', borderTop: '1px solid var(--color-border)' }}>
          <Link href="/admin" className={styles.navItem} onClick={onClose}>
            <span className={styles.navIcon}>⚡</span>
            <span>لوحة الإدارة</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
