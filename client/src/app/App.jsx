import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ROLE } from '@v360/shared/constants';
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router';
import ActivityPage from '../features/admin/ActivityPage.jsx';
import BranchesPage from '../features/admin/BranchesPage.jsx';
import ChecklistPage from '../features/admin/ChecklistPage.jsx';
import UsersPage from '../features/admin/UsersPage.jsx';
import AccountPage from '../features/account/AccountPage.jsx';
import MyNotificationsPage from '../features/account/MyNotificationsPage.jsx';
import MyProfilePage from '../features/account/MyProfilePage.jsx';
import NotificationsPage from '../features/account/NotificationsPage.jsx';
import FavouritesPage from '../features/favourites/FavouritesPage.jsx';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage.jsx';
import AuthSlider from '../features/auth/AuthSlider.jsx';
import ResetPasswordPage from '../features/auth/ResetPasswordPage.jsx';
import InspectionPage from '../features/inspections/InspectionPage.jsx';
import StaffReportPage from '../features/inspections/StaffReportPage.jsx';
import InspectionsPage from '../features/inspections/InspectionsPage.jsx';
import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import CarPage from '../features/public/CarPage.jsx';
import CarsPage from '../features/public/CarsPage.jsx';
import HomePage from '../features/public/HomePage.jsx';
import CarReportPage from '../features/report/CarReportPage.jsx';
import UsedCarsPage from '../features/public/UsedCarsPage.jsx';
import MyRequestPage from '../features/sell/MyRequestPage.jsx';
import MyRequestsPage from '../features/sell/MyRequestsPage.jsx';
import SellYourCarPage from '../features/sell/SellYourCarPage.jsx';
import BookInspectionPage from '../features/appointments/BookInspectionPage.jsx';
import MyBookingsPage from '../features/appointments/MyBookingsPage.jsx';
import OwnCarReportPage from '../features/appointments/OwnCarReportPage.jsx';
import StaffAppointmentsPage from '../features/appointments/StaffAppointmentsPage.jsx';
import ArrivalPage from '../features/staff/ArrivalPage.jsx';
import ExistingStockPage from '../features/staff/ExistingStockPage.jsx';
import SellRequestsPage from '../features/staff/SellRequestsPage.jsx';
import RepairsPage from '../features/vehicles/RepairsPage.jsx';
import StockPage from '../features/vehicles/StockPage.jsx';
import VehicleHistoryPage from '../features/vehicles/VehicleHistoryPage.jsx';
import VehiclePage from '../features/vehicles/VehiclePage.jsx';
import VehiclesPage from '../features/vehicles/VehiclesPage.jsx';
import { AuthProvider, useAuth } from './AuthProvider.jsx';
import { RequireLogin, RequireRole } from './guards.jsx';
import { AccountLayout, HomeLayout, PublicLayout, StaffLayout } from './layouts.jsx';
import { ErrorPage, NotFoundPage } from './pages.jsx';

const BRANCH_STAFF = [ROLE.SALES_STAFF, ROLE.BRANCH_MANAGER];
const STAFF = [...BRANCH_STAFF, ROLE.ADMIN];
const HISTORY_READERS = [ROLE.BRANCH_MANAGER, ROLE.ADMIN];

// Server data lives in TanStack Query (client/CLAUDE.md).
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

// Two pages share an address: customers see the look of the website, staff that of the workspace.
function ByRole({ customer, staff }) {
  const { user } = useAuth();
  return user.role === ROLE.CUSTOMER ? customer : staff;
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
          { path: 'used-cars', Component: UsedCarsPage },
          { path: 'cars', Component: CarsPage },
          { path: 'cars/:carId', Component: CarPage },
          { path: 'cars/:carId/inspection-report', Component: CarReportPage },
          // One component for both addresses, so it stays on the screen and can animate.
          {
            Component: AuthSlider,
            children: [
              { path: 'login', element: null },
              { path: 'register', element: null },
            ],
          },
          { path: 'forgot-password', Component: ForgotPasswordPage },
          { path: 'reset-password', Component: ResetPasswordPage },
          { path: 'sell', element: guard(<SellYourCarPage />, [ROLE.CUSTOMER]) },
          { path: 'book-inspection', element: guard(<BookInspectionPage />, [ROLE.CUSTOMER]) },
          {
            path: 'my-bookings/:appointmentId/report',
            element: guard(<OwnCarReportPage />, [ROLE.CUSTOMER]),
          },
          { path: '*', Component: NotFoundPage },
        ],
      },
      {
        Component: AccountLayout,
        children: [
          {
            path: 'account',
            element: guard(<ByRole customer={<MyProfilePage />} staff={<AccountPage />} />),
          },
          {
            path: 'notifications',
            element: guard(
              <ByRole customer={<MyNotificationsPage />} staff={<NotificationsPage />} />,
            ),
          },
          { path: 'my-requests', element: guard(<MyRequestsPage />, [ROLE.CUSTOMER]) },
          { path: 'my-requests/:requestId', element: guard(<MyRequestPage />, [ROLE.CUSTOMER]) },
          { path: 'favourites', element: guard(<FavouritesPage />, [ROLE.CUSTOMER]) },
          { path: 'my-bookings', element: guard(<MyBookingsPage />, [ROLE.CUSTOMER]) },
        ],
      },
      {
        Component: StaffLayout,
        children: [
          { path: 'staff', element: <Navigate to="/staff/dashboard" replace /> },
          { path: 'staff/dashboard', element: guard(<DashboardPage />, STAFF) },
          { path: 'staff/sell-requests', element: guard(<SellRequestsPage />, BRANCH_STAFF) },
          { path: 'staff/arrivals/new', element: guard(<ArrivalPage />, [ROLE.SALES_STAFF]) },
          {
            path: 'staff/existing-stock/new',
            element: guard(<ExistingStockPage />, [ROLE.SALES_STAFF]),
          },
          { path: 'staff/appointments', element: guard(<StaffAppointmentsPage />, BRANCH_STAFF) },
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
          {
            path: 'staff/stock',
            element: guard(<StockPage />, [ROLE.BRANCH_MANAGER, ROLE.ADMIN]),
          },
          { path: 'staff/vehicles', element: guard(<VehiclesPage />, BRANCH_STAFF) },
          { path: 'staff/vehicles/:vehicleId', element: guard(<VehiclePage />, BRANCH_STAFF) },
          {
            path: 'staff/vehicles/:vehicleId/repairs',
            element: guard(<RepairsPage />, [ROLE.BRANCH_MANAGER]),
          },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
