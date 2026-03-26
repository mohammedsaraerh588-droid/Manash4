'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const publicPages = ['/', '/auth/login', '/auth/register'];

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const isPublic = publicPages.includes(pathname);

  if (isPublic) {
    return <>{children}</>;
  }

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <div className="app-content">
          {children}
        </div>
      </div>
    </div>
  );
}
