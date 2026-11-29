import { Button } from './ui.jsx';

// Something could not be loaded: what went wrong, and a button to try again.
export default function LoadError({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4 py-4">
      <p className="font-semibold text-fail">{message}</p>
      <Button variant="secondary" onClick={() => onRetry()}>
        Try again
      </Button>
    </div>
  );
}
