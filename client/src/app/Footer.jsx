import { MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from './AuthProvider.jsx';
import BrandLogo from '../components/BrandLogo.jsx';
import { useBranches } from '../features/sell/sellHooks.js';

const COLUMNS = [
  {
    title: 'Buy',
    links: [
      { to: '/cars', label: 'All cars' },
      { to: '/cars?transmission=automatic', label: 'Automatic cars' },
      { to: '/cars?maxPrice=3000000', label: 'Under Rs 30 lakh' },
    ],
  },
  {
    title: 'Sell',
    links: [
      { to: '/sell', label: 'Sell your car' },
      { to: '/book-inspection', label: 'Book an inspection' },
    ],
  },
];

// The last column depends on whether the person is logged in.
const GUEST_LINKS = [
  { to: '/login', label: 'Log in' },
  { to: '/register', label: 'Register' },
];

const USER_LINKS = [
  { to: '/account', label: 'My profile' },
  { to: '/notifications', label: 'Notifications' },
];

export default function Footer() {
  const { user } = useAuth();
  const columns = [...COLUMNS, { title: 'Account', links: user ? USER_LINKS : GUEST_LINKS }];
  const branches = useBranches().data ?? [];

  return (
    <footer className="mt-auto w-full shrink-0 bg-petrol text-white print:hidden">
      <div className="mx-auto max-w-page px-4 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.4fr]">
          <div>
            <Link to="/" className="inline-flex">
              <BrandLogo tone="light" className="h-14 w-auto" />
            </Link>
            <p className="mt-3 max-w-[240px] text-[14px] text-white/70">
              Used cars with an inspection report you can read before you visit.
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-[14px] font-bold text-white">{column.title}</h2>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-[14px] text-white/70 hover:text-plate">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="text-[14px] font-bold text-white">Our branches</h2>
            <ul className="mt-3 space-y-2">
              {branches.map((branch) => (
                <li key={branch.id} className="flex flex-wrap items-center gap-x-3 text-[14px]">
                  <span className="inline-flex items-center gap-1.5 text-white/90">
                    <MapPin aria-hidden="true" className="size-4 text-plate" />
                    {branch.city}
                  </span>
                  {branch.phone && (
                    <a
                      href={`tel:${branch.phone}`}
                      className="inline-flex items-center gap-1 text-white/60 hover:text-white"
                    >
                      <Phone aria-hidden="true" className="size-3.5" />
                      {branch.phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-white/10 pt-5 text-[13px] text-white/50">
          © {new Date().getFullYear()} AK Motors. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
