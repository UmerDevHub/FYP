import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

export function Dialog({ isOpen, onClose, title, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh-2rem)] overscroll-contain w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-white p-5 text-ink shadow-dialog backdrop:bg-ink/40 backdrop:backdrop-blur-[2px] open:animate-[dialog-open_180ms_ease-out] sm:p-6"
    >
      <div className="-mx-5 -mt-1 flex items-start justify-between gap-3 border-b border-line px-5 pb-4 sm:-mx-6 sm:px-6">
        <h2 id={titleId} className="font-heading text-[18px] leading-tight font-bold text-petrol">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-petrol"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </dialog>
  );
}

const TOAST_SECONDS = 5;

export function Toast({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, TOAST_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      role="status"
      className="fixed right-4 bottom-4 left-4 z-50 flex items-center justify-between gap-3 rounded-xl border border-pass/30 bg-emerald-50 px-4 py-3 text-[14px] font-semibold text-ink shadow-md sm:left-auto sm:max-w-sm"
    >
      <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-pass" />
      <p className="flex-1">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close message"
        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-pass/10 hover:text-ink"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
