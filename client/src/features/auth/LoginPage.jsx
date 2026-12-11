import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@v360/shared/schemas';
import { AlertCircle, CheckCircle2, Lock, Mail, TriangleAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Spinner } from '../../components/ui.jsx';
import { getStartPage, showServerFieldErrors, useLogIn } from './authHooks.js';
import { AuthField } from './AuthShell.jsx';

// Demo logins from the seed data. Shown only in development, never in a production build.
const DEMO_PASSWORD = 'Vehicle360demo';
const DEMO_LOGINS = [
  { label: 'Admin', email: 'admin@vehicle360.test' },
  { label: 'Manager', email: 'manager1@vehicle360.test' },
  { label: 'Staff', email: 'staff1@vehicle360.test' },
  { label: 'Customer', email: 'customer@vehicle360.test' },
];

function isLockoutError(error) {
  if (!error) return false;
  if (error.status === 429) return true;
  return /lock|many|wait|minute/i.test(error.message ?? '');
}

// The log in side of AuthSlider.
export default function LoginForm({ onDone }) {
  const { startSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const logIn = useLogIn();
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  function sendForm(form) {
    logIn.mutate(form, {
      onSuccess: (answer) => {
        // The welcome screen plays first, then the session starts.
        onDone(`Welcome back, ${answer.data.user.name}`, () => {
          startSession(answer.data);
          // Back to the page that asked for a login, or the start page of this role.
          navigate(location.state?.returnTo ?? getStartPage(answer.data.user.role), {
            replace: true,
          });
        });
      },
      onError: (error) => showServerFieldErrors(error, setError),
    });
  }

  // One general message from the server: a wrong login, a locked account or too many attempts.
  const formError = logIn.isError && !logIn.error.details ? logIn.error.message : null;
  const lockout = isLockoutError(logIn.error);

  return (
    <>
      {formError && (
        <div
          role="alert"
          className={`mb-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[13px] font-semibold ${
            lockout
              ? 'border-amber/60 bg-amber-tint text-warn'
              : 'border-fail/30 bg-fail/10 text-fail'
          }`}
        >
          {lockout ? (
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          )}
          <span>{formError}</span>
        </div>
      )}

      {location.state?.message && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-pass/30 bg-pass/10 px-3.5 py-2.5 text-[13px] font-semibold text-pass"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{location.state.message}</span>
        </div>
      )}

      <h1 className="font-heading text-[26px] leading-tight font-extrabold tracking-tight text-petrol">
        Welcome back
      </h1>
      <p className="mt-1 text-[13.5px] text-muted">
        Log in to save cars and follow your sell requests
      </p>

      <form onSubmit={handleSubmit(sendForm)} noValidate className="mt-5 flex flex-col gap-4">
        <AuthField
          label="E-mail"
          Icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <AuthField
          label="Password"
          Icon={Lock}
          showPasswordToggle
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="inline-flex min-h-6 items-center text-[13px] font-semibold text-petrol hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={logIn.isPending}
          aria-busy={logIn.isPending}
          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-plate px-5 font-heading text-[15px] font-bold text-ink shadow-xs transition-[filter,scale] hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {logIn.isPending && <Spinner />}
          {logIn.isPending ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      {import.meta.env.DEV && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-[12px] font-semibold text-muted">Demo accounts</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {DEMO_LOGINS.map((demo) => (
              <button
                key={demo.email}
                type="button"
                title={demo.email}
                onClick={() => {
                  setValue('email', demo.email, { shouldValidate: true });
                  setValue('password', DEMO_PASSWORD, { shouldValidate: true });
                }}
                className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-[12.5px] font-semibold text-petrol transition-colors hover:bg-petrol-tint"
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
