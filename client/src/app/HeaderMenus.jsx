import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';

export const CUSTOMER_LINKS = [
  { to: '/account', label: 'Profile' },
  { to: '/my-requests', label: 'My Sell Requests' },
  { to: '/my-bookings', label: 'My Bookings' },
  { to: '/favourites', label: 'My Saved Cars' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/account#password', label: 'Change Password' },
];

export const STAFF_LINKS = [
  { to: '/staff', label: 'Staff Dashboard' },
  { to: '/account', label: 'Profile' },
  { to: '/notifications', label: 'Notifications' },
];

export const SELL_LINKS = [
  { to: '/sell', label: 'Sell Your Car' },
  { to: '/book-inspection', label: 'Book an Inspection' },
];

// paths: the addresses that underline the menu
export function makeMenus(makes) {
  const usedCarLinks = [
    { to: '/used-cars', label: 'Find Used Cars' },
    { to: '/cars', label: 'All Cars for Sale' },
  ];
  for (const make of makes.slice(0, 5)) {
    usedCarLinks.push({
      to: `/cars?make=${encodeURIComponent(make.value)}`,
      label: `${make.value} Cars`,
    });
  }

  return [
    { label: 'Used Cars', paths: ['/used-cars', '/cars'], links: usedCarLinks },
    {
      label: 'Sell Car',
      paths: ['/sell', '/my-requests'],
      links: [
        { to: '/sell', label: 'Sell Your Car' },
        { to: '/my-requests', label: 'My Sell Requests' },
      ],
    },
    {
      label: 'Car Inspection',
      paths: ['/book-inspection', '/my-bookings'],
      links: [
        { to: '/book-inspection', label: 'Schedule an Inspection' },
        { to: '/my-bookings', label: 'My Bookings' },
      ],
    },
    { label: 'Branches', to: '/#branches', paths: [] },
  ];
}

// A name with a menu under it. Opens by click, keyboard, or pointing with a mouse.
export function MenuButton({ label, links, buttonClassName, align = 'left', onLogOut }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const box = useRef(null);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function close(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
      if (event.type === 'pointerdown') {
        const isInside = box.current && box.current.contains(event.target);
        if (!isInside) {
          setIsOpen(false);
        }
      }
    }

    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [isOpen]);

  function handlePointer(event, willOpen) {
    if (event.pointerType === 'mouse') {
      setIsOpen(willOpen);
    }
  }

  let side = 'left-0';
  if (align === 'right') {
    side = 'right-0';
  }

  return (
    <div
      ref={box}
      className="relative flex h-full items-center"
      onPointerEnter={(event) => handlePointer(event, true)}
      onPointerLeave={(event) => handlePointer(event, false)}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className={`cursor-pointer ${buttonClassName}`}
      >
        {label}
        <span
          aria-hidden="true"
          className="inline-block border-x-4 border-t-4 border-x-transparent border-t-current"
        />
      </button>
      {isOpen && (
        <ul
          className={`absolute top-full z-40 min-w-[200px] border border-line bg-white py-2 text-[14px] text-ink shadow-[0_3px_8px_rgb(0_0_0/0.18)] ${side}`}
        >
          {links.map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                className="block px-5 py-1.5 whitespace-nowrap hover:bg-paper hover:text-plate"
              >
                {link.label}
              </Link>
            </li>
          ))}
          {onLogOut && (
            <li className="mt-2 border-t border-line pt-2">
              <button
                type="button"
                onClick={onLogOut}
                className="block w-full cursor-pointer px-5 py-1.5 text-left hover:bg-paper hover:text-plate"
              >
                Sign Out
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

// Every menu as one open list, for a phone
export function MobileMenu({ menus }) {
  return (
    <nav
      aria-label="Mobile menu"
      className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-96px)] overflow-y-auto border-t border-line bg-white text-ink shadow-lg lg:hidden"
    >
      {menus.map((menu) => {
        let links = menu.links;
        if (!links) {
          links = [{ to: menu.to, label: 'See our branches' }];
        }

        return (
          <div key={menu.label} className="border-b border-line px-4 py-2">
            <p className="py-1.5 font-heading text-[14px] font-bold text-petrol uppercase">
              {menu.label}
            </p>
            <ul>
              {links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="flex min-h-11 items-center pl-3 text-[15px]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
