import { ROLE } from '@v360/shared/constants';
import { useAuth } from '../../app/AuthProvider.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import ManagerDashboard from './ManagerDashboard.jsx';
import SalesDashboard from './SalesDashboard.jsx';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <>
      <title>Overview | AK Motors</title>
      {user.role === ROLE.SALES_STAFF && <SalesDashboard branchId={user.branchId} />}
      {user.role === ROLE.BRANCH_MANAGER && <ManagerDashboard branchId={user.branchId} />}
      {user.role === ROLE.ADMIN && <AdminDashboard />}
    </>
  );
}
