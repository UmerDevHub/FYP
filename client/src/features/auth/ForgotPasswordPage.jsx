import { zodResolver } from '@hookform/resolvers/zod';
import { LIMITS } from '@v360/shared/constants';
import { forgotPasswordSchema } from '@v360/shared/schemas';
import { AlertCircle, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Spinner } from '../../components/ui.jsx';
import { useForgotPassword } from './authHooks.js';
import AuthShell, { AuthField } from './AuthShell.jsx';

// FR-AU-04: one field and one button. After sending, the page shows the server's sentence, which
// is the same for every e-mail, so it never tells anyone whether an account exists.
export default function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  if (forgotPassword.isSuccess) {
    return (
      <AuthShell backTo="/login" backLabel="Back to log in">
        <title>Check your e-mail | AK Motors</title>
        <div className="py-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-pass/12 text-pass">
            <Mail aria-hidden="true" className="size-7" />
          </div>
          <h1 className="mt-4 site-title">Check your e-mail</h1>
          <p className="mt-2 text-[14px] text-ink" role="status">
            {forgotPassword.data.data.message}
          </p>
          <p className="mt-1.5 text-[13px] text-muted">
            The link works once, for {LIMITS.RESET_LINK_MINUTES} minutes.
          </p>
          <Link
            to="/login"
            className="mt-6 site-btn site-btn-accent min-h-[46px] w-full font-heading font-bold"
          >
            Back to log in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell backTo="/login" backLabel="Back to log in">
      <title>Forgot password | AK Motors</title>

      <h1 className="site-title">Forgot your password?</h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
        Enter your e-mail and we will send you a link to set a new one.
      </p>

      <form
        onSubmit={handleSubmit((form) => forgotPassword.mutate(form))}
        noValidate
        className="mt-5 flex flex-col gap-4"
      >
        <AuthField
          label="E-mail"
          Icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        {forgotPassword.isError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{forgotPassword.error.message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={forgotPassword.isPending}
          aria-busy={forgotPassword.isPending}
          className="site-btn site-btn-accent min-h-[46px] w-full font-heading font-bold"
        >
          {forgotPassword.isPending && <Spinner />}
          {forgotPassword.isPending ? 'Sending link…' : 'Send link'}
        </button>
      </form>
    </AuthShell>
  );
}
