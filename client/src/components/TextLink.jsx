import { Link } from 'react-router';

// A link that stands alone in a line or a table cell, tall enough to tap.
export default function TextLink({ to, children }) {
  return (
    <Link
      to={to}
      className="ui-textlink inline-flex min-h-target items-center text-[14px] font-semibold text-petrol underline underline-offset-2 transition-colors hover:text-petrol-light"
    >
      {children}
    </Link>
  );
}
