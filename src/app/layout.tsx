'use client';

import './globals.css';
import { Sidebar } from '@/components/ui/sidebar';
import { Header } from '@/components/ui/header';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getUserRole } from '@/app/actions';

// Routes that should NOT show the Forensic sidebar
const USER_ROUTES = ['/login', '/register', '/user'];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const fetchRole = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const r = await getUserRole(session.user.id);
        setRole(r);
      }
    };
    fetchRole();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        const r = await getUserRole(session.user.id);
        setRole(r);
      } else {
        setRole(null);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Check if current route is a user route or if role is standard USER
  const isForensicHidden = USER_ROUTES.some(route => pathname?.startsWith(route)) || role === 'USER';

  // If it's a user route or a basic user, render without the forensic sidebar
  if (isForensicHidden) {
    return (
      <html lang="en" className="dark" suppressHydrationWarning>
        <body className="bg-slate-950 text-slate-100 selection:bg-cyan-500/30">
          {children}
        </body>
      </html>
    );
  }

  // Forensic portal with sidebar for ADMIN / EMPLOYEE
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="bg-slate-950 text-slate-100 selection:bg-cyan-500/30">
        <div className="flex h-screen overflow-hidden">
          <div className="hidden md:block">
            <Sidebar role={role || 'USER'} />
          </div>
          <div className="flex-1 flex flex-col md:ml-64 overflow-hidden relative z-0">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 -z-10 pointer-events-none" />
            <Header />
            <main className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
