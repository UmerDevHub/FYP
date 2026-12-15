import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema } from '@v360/shared/schemas';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import BrandLogo from '../../components/BrandLogo.jsx';
import { Spinner } from '../../components/ui.jsx';
import { showServerFieldErrors, useLogIn, useRegister } from './authHooks.js';
import DemoAccounts from './DemoAccounts.jsx';
import FloatingField from './FloatingField.jsx';
import GoogleButton from './GoogleButton.jsx';

export const FIRST_FIELD = 'input:not([tabindex="-1"])';

function FormError({ mutation }) {
  if (!mutation.isError || mutation.error.details) return null;
  return (
    <p role="alert" className="auth-modal-alert">
      <AlertCircle aria-hidden="true" className="mt-px size-4 shrink-0" />
      <span>{mutation.error.message}</span>
    </p>
  );
}

function SubmitButton({ isPending = false, idleText, busyText }) {
  let buttonText = idleText;
  if (isPending) {
    buttonText = busyText;
  }

  return (
    <button
      type="submit"
      disabled={isPending}
      aria-busy={isPending}
      className="site-btn site-btn-accent auth-modal-submit font-heading font-bold"
    >
      {isPending && <Spinner />}
      {buttonText}
    </button>
  );
}

function Heading({ id, title, children }) {
  return (
    <>
      <BrandLogo tone="dark" className="auth-modal-logo" />
      <h2 id={id} className="auth-modal-title">
        {title}
      </h2>
      <p className="auth-modal-text">{children}</p>
    </>
  );
}

function SwitchLine({ text, buttonText, onClick }) {
  return (
    <p className="auth-modal-switch">
      {text}{' '}
      <button type="button" onClick={onClick}>
        {buttonText}
      </button>
    </p>
  );
}

export function LoginForm({ titleId, onSuccess, onOther, onClose }) {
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
      onSuccess: (answer) => onSuccess(answer.data),
      onError: (error) => showServerFieldErrors(error, setError),
    });
  }

  let pendingEmail = '';
  if (logIn.variables) {
    pendingEmail = logIn.variables.email;
  }

  function pickDemo(account) {
    setValue('email', account.email);
    setValue('password', account.password);
    handleSubmit(sendForm)();
  }

  return (
    <>
      <div className="auth-modal-body">
        <Heading id={titleId} title="Welcome back">
          Sign in to your AK Motors account
        </Heading>
        <form onSubmit={handleSubmit(sendForm)} noValidate className="auth-modal-form">
          <GoogleButton />
          <FormError mutation={logIn} />
          <FloatingField
            label="E-mail"
            type="email"
            autoComplete="email"
            example="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <FloatingField
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Link to="/forgot-password" onClick={onClose} className="auth-modal-forgot">
            Forgot password?
          </Link>
          <SubmitButton isPending={logIn.isPending} idleText="Sign in" busyText="Signing in…" />
        </form>
      </div>
      <div className="auth-modal-foot">
        <SwitchLine text="New to AK Motors?" buttonText="Create account" onClick={onOther} />
        <DemoAccounts onPick={pickDemo} isPending={logIn.isPending} pendingEmail={pendingEmail} />
      </div>
    </>
  );
}

export function RegisterForm({ titleId, onSuccess, onOther }) {
  const registerAccount = useRegister();
  const [isSecondStep, setIsSecondStep] = useState(false);
  const form = useRef(null);
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) });

  // Each step starts in its first field.
  useEffect(() => {
    form.current.querySelector(FIRST_FIELD).focus();
  }, [isSecondStep]);

  async function checkEmail(event) {
    event.preventDefault();
    const isEmailValid = await trigger('email');
    if (isEmailValid) {
      setIsSecondStep(true);
    }
  }

  function sendForm(values) {
    registerAccount.mutate(values, {
      onSuccess: (answer) => onSuccess(answer.data),
      onError: (error) => {
        // An e-mail that is already used: its field is on the first step.
        if (error.details && error.details.email) {
          setIsSecondStep(false);
        }
        showServerFieldErrors(error, setError);
      },
    });
  }

  if (!isSecondStep) {
    return (
      <>
        <div className="auth-modal-body">
          <Heading id={titleId} title="Create your account">
            It is free and takes a minute
          </Heading>
          <form ref={form} onSubmit={checkEmail} noValidate className="auth-modal-form">
            <GoogleButton />
            <FloatingField
              key="email"
              label="E-mail"
              type="email"
              autoComplete="email"
              example="you@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <SubmitButton idleText="Continue" />
          </form>
        </div>
        <div className="auth-modal-foot">
          <SwitchLine text="Already have an account?" buttonText="Sign in" onClick={onOther} />
        </div>
      </>
    );
  }

  return (
    <div className="auth-modal-body">
      <button type="button" onClick={() => setIsSecondStep(false)} className="auth-modal-back">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back
      </button>
      <Heading id={titleId} title="Almost done">
        Your account will use <b className="break-all text-ink">{getValues('email')}</b>
      </Heading>
      <form ref={form} onSubmit={handleSubmit(sendForm)} noValidate className="auth-modal-form">
        <FormError mutation={registerAccount} />
        <input
          type="email"
          autoComplete="username"
          value={getValues('email')}
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />
        <FloatingField
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
        <FloatingField
          label="Mobile number"
          type="tel"
          autoComplete="tel"
          example="0300-1234567"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <FloatingField
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          error={errors.password?.message}
          {...register('password')}
        />
        <SubmitButton
          isPending={registerAccount.isPending}
          idleText="Create account"
          busyText="Creating account…"
        />
      </form>
    </div>
  );
}
