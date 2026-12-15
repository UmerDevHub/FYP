import { Spinner } from './ui.jsx';

export default function LoadingText({ children }) {
  return (
    <p className="flex items-center gap-2.5 py-4 text-[14px] font-medium text-muted" role="status">
      <span className="inline-flex text-petrol">
        <Spinner />
      </span>
      {children}
    </p>
  );
}
