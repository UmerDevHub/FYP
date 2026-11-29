import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ROLE } from '@v360/shared/constants';
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router';
import ActivityPage from '../features/admin/ActivityPage.jsx';
import BranchesPage from '../features/admin/BranchesPage.jsx';
import ChecklistPage from '../features/admin/ChecklistPage.jsx';
import UsersPage from '../features/admin/UsersPage.jsx';
import AccountPage from '../features/account/AccountPage.jsx';
import NotificationsPage from '../features/account/NotificationsPage.jsx';
import FavouritesPage from '../features/favourites/FavouritesPage.jsx';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';
import RegisterPage from '../features/auth/RegisterPage.jsx';
import ResetPasswordPage from '../features/auth/ResetPasswordPage.jsx';
import InspectionPage from '../features/inspections/InspectionPage.jsx';
import StaffReportPage from '../features/inspections/StaffReportPage.jsx';
import InspectionsPage from '../features/inspections/InspectionsPage.jsx';
import CarPage from '../features/public/CarPage.jsx';
import CarsPage from '../features/public/CarsPage.jsx';
import HomePage from '../features/public/HomePage.jsx';
import MyRequestPage from '../features/sell/MyRequestPage.jsx';
import MyRequestsPage from '../features/sell/MyRequestsPage.jsx';
import SellYourCarPage from '../features/sell/SellYourCarPage.jsx';
import ArrivalPage from '../features/staff/ArrivalPage.jsx';
import SellRequestsPage from '../features/staff/SellRequestsPage.jsx';
import RepairsPage from '../features/vehicles/RepairsPage.jsx';
import StockPage from '../features/vehicles/StockPage.jsx';
import VehicleHistoryPage from '../features/vehicles/VehicleHistoryPage.jsx';
import VehiclePage from '../features/vehicles/VehiclePage.jsx';
import VehiclesPage from '../features/vehicles/VehiclesPage.jsx';
import { AuthProvider, useAuth } from './AuthProvider.jsx';
import { RequireLogin, RequireRole } from './guards.jsx';
import KitPage from './KitPage.jsx';
import { HomeLayout, PublicLayout, StaffLayout } from './layouts.jsx';
import { ErrorPage, NotFoundPage } from './pages.jsx';

const BRANCH_STAFF = [ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER];
const STAFF = [...BRANCH_STAFF, ROLE.ADMIN];
const HISTORY_READERS = [ROLE.BRANCH_MANAGER, ROLE.ADMIN];

// The kit page is for the team only: a production build has no /kit address.
const developmentRoutes = import.meta.env.DEV ? [{ path: 'kit', Component: KitPage }] : [];

// Server data lives in TanStack Query (apps/web/CLAUDE.md).
const queryClient = new QueryClient();

// AuthProvider sits inside the router, because it sends people to /login.
function Root() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    </QueryClientProvider>
  );
}

// /staff opens the first page of the role.
function StaffHome() {
  const { user } = useAuth();
  if (user.role === ROLE.ADMIN) {
    return <Navigate to="/staff/users" replace />;
  }
  return <Navigate to="/staff/sell-requests" replace />;
}

// A page that needs a login, and (when roles are given) one of those roles.
// The server checks the same again on every request.
function guard(page, roles) {
  if (!roles) {
    return <RequireLogin>{page}</RequireLogin>;
  }
  return (
    <RequireLogin>
      <RequireRole roles={roles}>{page}</RequireRole>
    </RequireLogin>
  );
}

// Every address of the app. A layout route has no path: it only wraps the pages inside it.
const router = createBrowserRouter([
  {
    Component: Root,
    ErrorBoundary: ErrorPage,
    children: [
      { Component: HomeLayout, children: [{ index: true, Component: HomePage }] },
      {
        Component: PublicLayout,
        children: [
          { path: 'cars', Component: CarsPage },
          { path: 'cars/:carId', Component: CarPage },
          { path: 'login', Component: LoginPage },
          { path: 'register', Component: RegisterPage },
          { path: 'forgot-password', Component: ForgotPasswordPage },
          { path: 'reset-password', Component: ResetPasswordPage },
          { path: 'sell', element: guard(<SellYourCarPage />, [ROLE.CUSTOMER]) },
          { path: 'my-requests', element: guard(<MyRequestsPage />, [ROLE.CUSTOMER]) },
          { path: 'my-requests/:requestId', element: guard(<MyRequestPage />, [ROLE.CUSTOMER]) },
          { path: 'favourites', element: guard(<FavouritesPage />, [ROLE.CUSTOMER]) },
          { path: 'account', element: guard(<AccountPage />) },
          { path: 'notifications', element: guard(<NotificationsPage />) },
          { path: '*', Component: NotFoundPage },
        ],
      },
      {
        Component: StaffLayout,
        children: [
          { path: 'staff', element: guard(<StaffHome />, STAFF) },
          { path: 'staff/sell-requests', element: guard(<SellRequestsPage />, BRANCH_STAFF) },
          { path: 'staff/arrivals/new', element: guard(<ArrivalPage />, [ROLE.SALES_STAFF]) },
          { path: 'staff/inspections', element: guard(<InspectionsPage />, BRANCH_STAFF) },
          {
            path: 'staff/inspections/:inspectionId',
            element: guard(<InspectionPage />, BRANCH_STAFF),
          },
          {
            path: 'staff/inspections/:inspectionId/report',
            element: guard(<StaffReportPage />, BRANCH_STAFF),
          },
          {
            path: 'staff/vehicles/:vehicleId/history',
            element: guard(<VehicleHistoryPage />, HISTORY_READERS),
          },
          { path: 'staff/users', element: guard(<UsersPage />, [ROLE.ADMIN]) },
          { path: 'staff/branches', element: guard(<BranchesPage />, [ROLE.ADMIN]) },
          { path: 'staff/checklist', element: guard(<ChecklistPage />, [ROLE.ADMIN]) },
          { path: 'staff/activity', element: guard(<ActivityPage />, [ROLE.ADMIN]) },
          { path: 'staff/stock', element: guard(<StockPage />, [ROLE.BRANCH_MANAGER]) },
          { path: 'staff/vehicles', element: guard(<VehiclesPage />, BRANCH_STAFF) },
          { path: 'staff/vehicles/:vehicleId', element: guard(<VehiclePage />, BRANCH_STAFF) },
          {
            path: 'staff/vehicles/:vehicleId/repairs',
            element: guard(<RepairsPage />, [ROLE.BRANCH_MANAGER]),
          },
        ],
      },
      ...developmentRoutes,
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
