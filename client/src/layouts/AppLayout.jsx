import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/nav/Sidebar';
import MobileTopBar from '../components/nav/MobileTopBar';
import BottomNav from '../components/nav/BottomNav';
import PageTransition from '../components/PageTransition';
import InlineLoader from '../components/InlineLoader';

export default function AppLayout() {
  return (
    <div className="relative min-h-dvh">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="corner-glow" aria-hidden="true" />
      <Sidebar />
      <MobileTopBar />
      <main
        id="main"
        tabIndex={-1}
        className="relative z-10 pb-[calc(6rem+env(safe-area-inset-bottom))] outline-none md:pb-0 md:pl-[88px] print:p-0"
      >
        <Suspense fallback={<InlineLoader label="Loading page" />}>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </Suspense>
      </main>
      <BottomNav />
    </div>
  );
}
