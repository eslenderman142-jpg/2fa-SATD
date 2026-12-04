import React, { useState } from 'react';
import { MobileDrawer } from './MobileDrawer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar />
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <div className="app-main">
        <Topbar onOpenDrawer={() => setDrawerOpen(true)} />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
