import { ROLE } from '@v360/shared/constants';
import { Outlet } from 'react-router';
import { useAuth } from './AuthProvider.jsx';
import Footer from './Footer.jsx';
import SiteHeader from './SiteHeader.jsx';
import WorkspaceLayout from './WorkspaceLayout.jsx';

// Admins, managers and sales staff work inside the workspace. While the login is checked, or for a
// customer who opened a staff address, the guard's message shows inside the public layout.
export function StaffLayout() {
  const { user } = useAuth();
  if (!user || user.role === ROLE.CUSTOMER) return <PublicLayout />;
  return <WorkspaceLayout />;
}

// The home page uses the whole width of the screen: its sections set their own width.
export function HomeLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Public pages and the pages of a logged-in customer: mobile first, one column.
export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main className="mx-auto w-full max-w-page flex-1 px-4 py-8 sm:px-8 lg:px-12">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Logged-in staff, managers and admins stay inside StaffLayout on /account and /notifications,
// so the header and sidebar never jump when opening those pages.
export function AccountLayout() {
  const { user } = useAuth();
  if (user && user.role !== ROLE.CUSTOMER) {
    return <WorkspaceLayout />;
  }
  return <PublicLayout />;
}
