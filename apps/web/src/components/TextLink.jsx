import { Link } from 'react-router';

// A link that stands alone in a line or a table cell, tall enough to tap.
export default function TextLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-target items-center font-semibold text-petrol underline"
    >
      {children}
    </Link>
  );
}
