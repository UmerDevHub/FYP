import { ROLE } from '@v360/shared/constants';
import { useAuth } from '../../app/AuthProvider.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import ManagerDashboard from './ManagerDashboard.jsx';
import SalesDashboard from './SalesDashboard.jsx';

// The heading "Dashboard" is in the top bar of the workspace.
export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <>
      <title>Dashboard | AK Motors</title>
      {user.role === ROLE.SALES_STAFF && <SalesDashboard />}
      {user.role === ROLE.BRANCH_MANAGER && <ManagerDashboard branchId={user.branchId} />}
      {user.role === ROLE.ADMIN && <AdminDashboard />}
    </>
  );
}
