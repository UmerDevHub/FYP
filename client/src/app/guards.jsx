import { ShieldAlert } from 'lucide-react';
import { Navigate, useLocation } from 'react-router';
import LoadingText from '../components/LoadingText.jsx';
import { useAuth } from './AuthProvider.jsx';

// These guards only decide what the screen shows. The server checks the role again on every
// request (FR-AU-06): hiding a page is never the only protection (NFR-SC-02).

function CheckingLogin() {
  return (
    <div className="guard-page">
      <LoadingText>Checking your login.</LoadingText>
    </div>
  );
}

// Not logged in: go to the login page, and come back here after logging in.
export function RequireLogin({ children }) {
  const { user, isChecking } = useAuth();
  const location = useLocation();

  if (isChecking) return <CheckingLogin />;
  if (!user) return <Navigate to="/login" replace state={{ returnTo: location.pathname }} />;
  return children;
}

// Logged in with another role: a plain page that says so.
export function RequireRole({ roles, children }) {
  const { user } = useAuth();

  if (!roles.includes(user.role)) {
    return (
      <div className="guard-page">
        <div className="mx-auto mt-6 flex max-w-lg flex-col items-center rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs">
          <span
            aria-hidden="true"
            className="inline-flex size-12 items-center justify-center rounded-full bg-fail/10 text-fail"
          >
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="mt-4 font-heading text-[24px] font-bold text-petrol">
            This page is not for your account
          </h1>
          <p className="mt-2 text-[14.5px] text-muted">
            You are logged in, but your account cannot open this page.
          </p>
        </div>
      </div>
    );
  }
  return children;
}
