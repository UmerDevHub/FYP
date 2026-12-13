import { ROLE } from '@v360/shared/constants';
import { Outlet } from 'react-router';
import { useAuth } from './AuthProvider.jsx';
import MyAccountShell from '../features/account/MyAccountShell.jsx';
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

// The home page: the header lies on the dark top of the page.
export function HomeLayout() {
  return (
    <div className="site relative flex min-h-screen flex-col">
      <div className="absolute inset-x-0 top-0 z-30">
        <SiteHeader isDark />
      </div>
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Every other public page and the pages of a logged-in customer. A page sets its own width with
// .site-container, because some have bands over the whole screen.
export function PublicLayout({ children }) {
  return (
    <div className="site flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children ?? <Outlet />}</main>
      <Footer />
    </div>
  );
}

// The pages of "my account". A customer sees them under the box with the name and the tabs. Staff,
// managers and admins stay inside their workspace, so the header and sidebar never jump.
export function AccountLayout() {
  const { user } = useAuth();
  if (!user) return <PublicLayout />;
  if (user.role !== ROLE.CUSTOMER) return <WorkspaceLayout />;
  return (
    <PublicLayout>
      <MyAccountShell>
        <Outlet />
      </MyAccountShell>
    </PublicLayout>
  );
}
