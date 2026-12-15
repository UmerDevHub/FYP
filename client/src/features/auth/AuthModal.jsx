import { ROLE } from '@v360/shared/constants';
import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { FIRST_FIELD, LoginForm, RegisterForm } from './AuthForms.jsx';
import './AuthModal.css';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled], [tabindex="-1"])';

// Pages that staff can use. From any other page they go to their dashboard after signing in.
const STAFF_PAGES = /^\/(staff|account|notifications)/;

export default function AuthModal() {
  const { user, isChecking, authView, openAuth, closeAuth, startSession } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const card = useRef(null);
  const opener = useRef(null);
  const titleId = useId();
  const isOpen = authView !== null && !user && !isChecking;

  // Locks the page behind and gives focus back on close. Browser Back closes it too.
  useEffect(() => {
    if (!isOpen) return undefined;

    opener.current = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('popstate', closeAuth);

    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener('popstate', closeAuth);
      if (opener.current && opener.current.isConnected) {
        opener.current.focus();
      }
    };
  }, [isOpen, closeAuth]);

  // The first field gets the focus on open and on every switch between the two views.
  useEffect(() => {
    if (isOpen && card.current) {
      const firstField = card.current.querySelector(FIRST_FIELD);
      if (firstField) {
        firstField.focus();
      }
    }
  }, [isOpen, authView]);

  if (!isOpen) return null;

  // Escape closes; Tab stays inside the card.
  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeAuth();
      return;
    }
    if (event.key !== 'Tab') return;

    const items = card.current.querySelectorAll(FOCUSABLE);
    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  // A customer stays on the page. Staff go to their dashboard, unless this page is already theirs.
  function handleSuccess(session) {
    closeAuth();
    startSession(session);

    const isStaff = session.user.role !== ROLE.CUSTOMER;
    const isOnStaffPage = STAFF_PAGES.test(pathname);
    if (isStaff && !isOnStaffPage) {
      navigate('/staff');
    }
  }

  function handleOverlayClick(event) {
    if (event.target === event.currentTarget) {
      closeAuth();
    }
  }

  let form = (
    <RegisterForm
      key="register"
      titleId={titleId}
      onSuccess={handleSuccess}
      onOther={() => openAuth('login')}
    />
  );
  if (authView === 'login') {
    form = (
      <LoginForm
        key="login"
        titleId={titleId}
        onSuccess={handleSuccess}
        onOther={() => openAuth('register')}
        onClose={closeAuth}
      />
    );
  }

  return createPortal(
    <div
      className="site auth-modal-overlay"
      onMouseDown={handleOverlayClick}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="auth-modal-card"
      >
        <button type="button" aria-label="Close" onClick={closeAuth} className="auth-modal-close">
          <X aria-hidden="true" className="size-5" />
        </button>

        {form}
      </div>
    </div>,
    document.body,
  );
}
