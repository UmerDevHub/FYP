import { ArrowLeft, Check } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import BrandLogo from '../../components/BrandLogo.jsx';
import LoginForm from './LoginPage.jsx';
import RegisterForm from './RegisterPage.jsx';

// How long the "welcome" screen stays before the next page opens.
const SUCCESS_MS = 2600;

const PANEL_TEXT = {
  login: {
    title: 'New here?',
    text: 'Create an account to save the cars you like and sell yours to us.',
    button: 'Create account',
    to: '/register',
  },
  register: {
    title: 'Welcome back!',
    text: 'Already have an account? Log in to see your saved cars and requests.',
    button: 'Log in',
    to: '/login',
  },
};

function BackLink() {
  return (
    <Link
      to="/cars"
      className="mb-4 inline-flex min-h-target items-center gap-1.5 self-start text-[13px] font-semibold text-muted transition-colors hover:text-plate"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Back to cars
    </Link>
  );
}

// One of the two forms. The hidden one cannot be clicked or reached with the keyboard.
function Pane({ isActive, from, children }) {
  const hidden = `max-md:hidden md:pointer-events-none md:opacity-0 ${from}`;
  return (
    <div
      inert={!isActive}
      className={`flex min-w-0 flex-col justify-center p-6 transition-[opacity,translate] duration-[1200ms] ease-[cubic-bezier(0.65,0,0.25,1)] sm:p-10 ${
        isActive ? 'auth-enter opacity-100 md:delay-300' : hidden
      }`}
    >
      <BackLink />
      {children}
    </div>
  );
}

// The dark panel that slides from one side of the card to the other.
function SlidingPanel({ isLogin }) {
  const { state } = useLocation();

  return (
    <div
      className={`absolute inset-y-0 left-0 z-10 hidden w-1/2 overflow-hidden bg-petrol text-white transition-[translate,border-radius] duration-[1200ms] ease-[cubic-bezier(0.65,0,0.25,1)] md:block ${
        isLogin ? 'translate-x-full rounded-l-[110px]' : 'translate-x-0 rounded-r-[110px]'
      }`}
    >
      <div aria-hidden="true" className="auth-glow -top-24 -right-16 size-72" />
      <div
        aria-hidden="true"
        className="auth-glow -bottom-28 -left-20 size-80 [animation-delay:-4s]"
      />

      {Object.entries(PANEL_TEXT).map(([mode, panel]) => {
        const isShown = (mode === 'login') === isLogin;
        return (
          <div
            key={mode}
            inert={!isShown}
            className={`absolute inset-0 flex flex-col items-center justify-center px-12 text-center transition-[opacity,translate] duration-700 ${
              isShown ? 'translate-y-0 opacity-100 delay-500' : 'translate-y-6 opacity-0'
            }`}
          >
            <BrandLogo tone="light" className="h-20 w-auto" />
            <p className="mt-8 font-heading text-[28px] font-bold">{panel.title}</p>
            <p className="mt-3 max-w-[290px] text-[15px] leading-relaxed text-white/75">
              {panel.text}
            </p>
            <Link
              to={panel.to}
              state={state}
              className="mt-8 inline-flex min-h-12 items-center rounded-lg border-2 border-plate px-10 text-[14px] font-bold text-white transition-colors hover:bg-plate"
            >
              {panel.button}
            </Link>
          </div>
        );
      })}
    </div>
  );
}

// On a phone there is no room for two sides, so two tabs with a sliding marker switch the form.
function MobileTabs({ isLogin }) {
  const { state } = useLocation();
  const tab = 'relative z-10 flex min-h-target items-center justify-center text-[14px] font-bold';

  return (
    <div className="relative m-4 mb-0 grid grid-cols-2 rounded-xl bg-paper p-1 md:hidden">
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-plate transition-transform duration-700 ${
          isLogin ? 'translate-x-0' : 'translate-x-full'
        }`}
      />
      <Link to="/login" state={state} className={`${tab} ${isLogin ? 'text-white' : 'text-muted'}`}>
        Log in
      </Link>
      <Link
        to="/register"
        state={state}
        className={`${tab} ${isLogin ? 'text-muted' : 'text-white'}`}
      >
        Create account
      </Link>
    </div>
  );
}

function SuccessScreen({ message }) {
  return (
    <div
      role="status"
      className="auth-success absolute inset-0 z-20 flex flex-col items-center justify-center bg-petrol px-6 text-center text-white"
    >
      <span className="auth-pop flex size-24 items-center justify-center rounded-full bg-plate">
        <Check aria-hidden="true" className="size-12" strokeWidth={3} />
      </span>
      <p className="mt-6 font-heading text-[24px] font-bold">{message}</p>
      <p className="mt-2 text-[15px] text-white/70">Taking you in…</p>
    </div>
  );
}

// /login and /register share this page, so moving between them slides instead of reloading.
export default function AuthSlider() {
  const isLogin = useLocation().pathname === '/login';
  const [success, setSuccess] = useState('');

  // Shows the welcome screen, then runs what comes next.
  function finish(message, next) {
    setSuccess(message);
    setTimeout(next, SUCCESS_MS);
  }

  return (
    <div className="px-4 py-12 max-sm:py-6">
      <div className="auth-card relative mx-auto w-full max-w-[1000px] overflow-hidden rounded-2xl border border-line bg-white text-ink">
        <title>{isLogin ? 'Log in | AK Motors' : 'Create account | AK Motors'}</title>
        <MobileTabs isLogin={isLogin} />
        <div className="grid md:min-h-[660px] md:grid-cols-2">
          <Pane isActive={isLogin} from="md:-translate-x-16">
            <LoginForm onDone={finish} />
          </Pane>
          <Pane isActive={!isLogin} from="md:translate-x-16">
            <RegisterForm onDone={finish} />
          </Pane>
        </div>
        <SlidingPanel isLogin={isLogin} />
        {success && <SuccessScreen message={success} />}
      </div>
    </div>
  );
}
