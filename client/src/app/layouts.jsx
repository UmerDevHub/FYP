import { ROLE } from '@v360/shared/constants';
import { Outlet } from 'react-router';
import { useAuth } from './AuthProvider.jsx';
import LoadingText from '../components/LoadingText.jsx';
import MyAccountShell from '../features/account/MyAccountShell.jsx';
import Footer from './Footer.jsx';
import SiteHeader from './SiteHeader.jsx';
import WorkspaceLayout from './WorkspaceLayout.jsx';

// Staff work in the workspace. A customer on a staff address gets the public layout.
export function StaffLayout() {
  const { user, isChecking } = useAuth();
  if (isChecking) {
    return (
      <main
        data-theme={localStorage.getItem('staffTheme') === 'dark' ? 'dark' : 'light'}
        className="workspace flex items-center justify-center"
      >
        <LoadingText>Checking your login.</LoadingText>
      </main>
    );
  }
  if (!user || user.role === ROLE.CUSTOMER) return <PublicLayout />;
  return <WorkspaceLayout />;
}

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

export function PublicLayout({ children }) {
  return (
    <div className="site flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children ?? <Outlet />}</main>
      <Footer />
    </div>
  );
}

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
