import { ShieldAlert } from 'lucide-react';
import { useEffect } from 'react';
import LoadingText from '../components/LoadingText.jsx';
import { useAuth } from './AuthProvider.jsx';

// These guards only decide what the screen shows. The server checks the role on every request.

function CheckingLogin() {
  return (
    <div className="guard-page">
      <LoadingText>Checking your login.</LoadingText>
    </div>
  );
}

function LoginNeeded() {
  const { openAuth } = useAuth();

  useEffect(() => openAuth('login'), [openAuth]);

  return (
    <div className="guard-page">
      <title>Sign in | AK Motors</title>
      <div className="mx-auto max-w-[440px] rounded-[12px] border border-line bg-white px-10 py-12 max-sm:px-5">
        <h1 className="auth-modal-title">Sign in to open this page</h1>
        <p className="auth-modal-text">It opens right after you sign in.</p>
        <button
          type="button"
          onClick={() => openAuth('login')}
          className="site-btn site-btn-accent auth-modal-submit mt-7 font-heading font-bold"
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => openAuth('register')}
          className="site-btn site-btn-outline auth-modal-submit mt-3 font-heading font-bold"
        >
          Create account
        </button>
      </div>
    </div>
  );
}

export function RequireLogin({ children }) {
  const { user, isChecking } = useAuth();

  if (isChecking) return <CheckingLogin />;
  if (!user) return <LoginNeeded />;
  return children;
}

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
