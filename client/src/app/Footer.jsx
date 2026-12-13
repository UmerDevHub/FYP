import { MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';
import {
  BODY_TYPE_LINKS,
  BUDGET_LINKS,
  CATEGORY_LINKS,
  makeFacetLinks,
} from '../features/public/browseLinks.js';
import { useCarFacets } from '../features/public/publicHooks.js';
import { useBranches } from '../features/sell/sellHooks.js';
import { useAuth } from './AuthProvider.jsx';

const EXPLORE_LINKS = [
  { to: '/used-cars', label: 'Used Cars' },
  { to: '/cars', label: 'All Cars for Sale' },
  { to: '/book-inspection', label: 'Car Inspection' },
  { to: '/#branches', label: 'Our Branches' },
];

const GUEST_LINKS = [
  { to: '/login', label: 'Sign In' },
  { to: '/register', label: 'Sign Up' },
  { to: '/forgot-password', label: 'Forgot Password' },
];

const USER_LINKS = [
  { to: '/account', label: 'My Profile' },
  { to: '/notifications', label: 'Notifications' },
];

const SELL_LINKS = [
  { to: '/sell', label: 'Sell Your Car' },
  { to: '/my-requests', label: 'My Sell Requests' },
  { to: '/my-bookings', label: 'My Bookings' },
];

function addEnding(links, start, end) {
  return links.map((link) => ({ ...link, label: `${start}${link.label}${end}` }));
}

function LinkColumn({ title, links }) {
  if (links.length === 0) return null;
  return (
    <nav aria-label={title}>
      <h2 className="font-body text-[16px] font-normal text-white">{title}</h2>
      <ul className="mt-3">
        {links.slice(0, 9).map((link) => (
          <li key={link.label}>
            <Link
              to={link.to}
              className="block py-[3px] text-[12.5px] leading-[16px] text-[#a9a9a9] hover:text-white max-sm:py-2 max-sm:text-[14px]"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function BranchColumn({ branches }) {
  return (
    <div>
      <h2 className="font-body text-[16px] font-normal text-white">Visit Our Branches</h2>
      <ul className="mt-3 space-y-3 text-[12.5px] text-[#a9a9a9] max-sm:text-[14px]">
        {branches.map((branch) => (
          <li key={branch.id}>
            <p className="flex items-start gap-1.5 text-white">
              <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#f08a4b]" />
              {branch.name}, {branch.city}
            </p>
            {branch.phone && (
              <a
                href={`tel:${branch.phone}`}
                className="mt-0.5 inline-flex items-center gap-1.5 py-1 hover:text-white"
              >
                <Phone aria-hidden="true" className="size-3.5" />
                {branch.phone}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { user } = useAuth();
  const facets = useCarFacets().data;
  const branches = useBranches().data ?? [];

  const makes = addEnding(makeFacetLinks(facets?.make, 'make'), '', ' Cars for Sale');
  const cities = addEnding(makeFacetLinks(facets?.city, 'city'), 'Cars in ', '');
  const colours = addEnding(makeFacetLinks(facets?.colour, 'colour'), '', ' Cars');

  return (
    <footer className="w-full shrink-0 border-t border-black bg-[#222222] pt-9 print:hidden">
      <div className="site-container">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[repeat(4,1fr)_1.25fr]">
          <LinkColumn title="Cars By Make" links={makes} />
          <LinkColumn title="Cars By City" links={cities} />
          <LinkColumn title="Explore AK Motors" links={EXPLORE_LINKS} />
          <LinkColumn title="My Account" links={user ? USER_LINKS : GUEST_LINKS} />
          <LinkColumn title="Sell On AK Motors" links={SELL_LINKS} />
          <LinkColumn title="Cars by Category" links={CATEGORY_LINKS} />
          <LinkColumn title="Cars by Body Type" links={BODY_TYPE_LINKS} />
          <LinkColumn title="Cars by Color" links={colours} />
          <LinkColumn title="Cars by Budget" links={BUDGET_LINKS} />
          <BranchColumn branches={branches} />
        </div>

        <p className="mt-8 border-t border-white/20 py-6 text-center text-[12.5px] text-[#a9a9a9]">
          Copyright © {new Date().getFullYear()} AK Motors. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
