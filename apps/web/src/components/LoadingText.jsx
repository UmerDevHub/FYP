import { Spinner } from './ui.jsx';

// What is loading, in words, with the spinner.
export default function LoadingText({ children }) {
  return (
    <p className="flex items-center gap-2 py-4 text-muted" role="status">
      <Spinner /> {children}
    </p>
  );
}
