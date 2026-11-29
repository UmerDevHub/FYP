import { Link } from 'react-router';

const LINKS = [
  { to: '/cars', label: 'Cars' },
  { to: '/sell', label: 'Sell your car' },
  { to: '/account', label: 'My account' },
];

export default function Footer() {
  return (
    <footer className="mt-auto bg-petrol text-paper print:hidden">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-4 py-8">
        <p>
          <span className="font-heading text-card font-bold">AK Motors</span>, used cars with an
          inspection report
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-6">
            {LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="inline-flex min-h-target items-center underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
