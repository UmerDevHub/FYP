import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '@v360/shared/schemas';
import { AlertCircle, Lock, Mail, Phone, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Spinner } from '../../components/ui.jsx';
import { showServerFieldErrors, useRegister } from './authHooks.js';
import { AuthField } from './AuthShell.jsx';

function passwordScore(password = '') {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Za-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (password.length >= 12 || /[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

const STRENGTH_BARS = [1, 2, 3, 4];

// FR-AU-01: a visitor registers as a customer with name, e-mail, phone and password.
export default function RegisterForm({ onDone }) {
  const { startSession } = useAuth();
  const navigate = useNavigate();
  const registerAccount = useRegister();
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const passwordValue = watch('password') ?? '';
  const score = passwordScore(passwordValue);

  function sendForm(form) {
    registerAccount.mutate(form, {
      onSuccess: (answer) => {
        onDone('Your account is ready', () => {
          startSession(answer.data);
          // UC-01: a new customer sees the cars first.
          navigate('/cars', { replace: true });
        });
      },
      onError: (error) => showServerFieldErrors(error, setError),
    });
  }

  const formError =
    registerAccount.isError && !registerAccount.error.details
      ? registerAccount.error.message
      : null;

  return (
    <>
      <h1 className="font-heading text-[26px] leading-tight font-extrabold tracking-tight text-petrol">
        Create your account
      </h1>
      <p className="mt-1 text-[13.5px] text-muted">Save cars you like and sell your car to us</p>

      {formError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(sendForm)} noValidate className="mt-4 flex flex-col gap-2.5">
        <AuthField
          label="Full name"
          Icon={User}
          autoComplete="name"
          placeholder="Your full name"
          error={errors.name?.message}
          {...register('name')}
        />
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
          label="Mobile number"
          Icon={Phone}
          type="tel"
          autoComplete="tel"
          placeholder="0300-1234567"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <div>
          <AuthField
            label="Password"
            Icon={Lock}
            showPasswordToggle
            autoComplete="new-password"
            placeholder="Create a password"
            error={errors.password?.message}
            {...register('password')}
          />
          <div aria-hidden="true" className="mt-1.5 grid grid-cols-4 gap-1.5">
            {STRENGTH_BARS.map((step) => {
              const filled = step <= score;
              const barColor = score >= 3 ? 'bg-pass' : score === 2 ? 'bg-amber' : 'bg-fail';
              return (
                <span
                  key={step}
                  className={`h-1.5 rounded-full transition-colors ${filled ? barColor : 'bg-line'}`}
                />
              );
            })}
          </div>
          <p className="mt-1 text-[12px] text-muted">
            At least 8 characters, with a letter and a number.
          </p>
        </div>

        <button
          type="submit"
          disabled={registerAccount.isPending}
          aria-busy={registerAccount.isPending}
          className="mt-1 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-plate px-5 font-heading text-[15px] font-bold text-ink shadow-xs transition-[filter,scale] hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {registerAccount.isPending && <Spinner />}
          {registerAccount.isPending ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </>
  );
}
