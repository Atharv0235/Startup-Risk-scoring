'use client';
import { usePathname } from 'next/navigation';
import Sidebar from "@/components/layout/Sidebar";
import InteractiveCursor from "@/components/ui/InteractiveCursor";

export default function LayoutWrapper({ children, className }) {
  const pathname = usePathname();
  
  // Normalize pathname to handle trailing slashes
  const normalizedPath = pathname && pathname.endsWith('/') && pathname.length > 1 
    ? pathname.slice(0, -1) 
    : pathname;

  // Don't render the sidebar or standard padding on the landing or signup pages
  const hideSidebarPaths = ['/signup', '/signin', '/login', '/landing.html', '/internal', '/auth'];
  const isAuthPage = hideSidebarPaths.some(path => normalizedPath === path || normalizedPath.startsWith(path));

  if (isAuthPage) {
    return (
      <body className={className} style={{ margin: 0, padding: 0 }}>
        {children}
      </body>
    );
  }

  return (
    <body className={className} style={{ display: 'flex', minHeight: '100vh', margin: 0, overflow: 'hidden' }}>
      <div className="gradient-bg" />
      <InteractiveCursor />
      <Sidebar className="animate-fade-in" />
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', marginLeft: '260px', width: 'calc(100% - 260px)', position: 'relative', zIndex: 10 }} className="animate-fade-in">
        {children}
      </main>
    </body>
  );
}
