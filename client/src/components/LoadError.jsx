import { TriangleAlert } from 'lucide-react';
import { Button } from './ui.jsx';

// Something could not be loaded: what went wrong, and a button to try again.
export default function LoadError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="mt-5 flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs"
    >
      <span
        aria-hidden="true"
        className="inline-flex size-12 items-center justify-center rounded-2xl bg-fail/10 text-fail"
      >
        <TriangleAlert className="size-6" />
      </span>
      <p className="max-w-sm text-[14px] font-medium text-ink">{message}</p>
      <Button variant="accent" onClick={() => onRetry()}>
        Try again
      </Button>
    </div>
  );
}
