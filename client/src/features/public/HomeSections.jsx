import { INSPECTION_POINTS } from '@v360/shared/inspectionChecklist';
import { Banknote, BadgeCheck, ClipboardCheck, KeyRound, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import showroomWorkshop from '../../assets/showroom-workshop.jpg';
import showroomLounge from '../../assets/showroom-lounge.jpg';
import civic from '../../assets/honda-civic.webp';
import crown from '../../assets/toyota-crown.webp';
import { Band, SectionHead, TickList } from '../../components/site/parts.jsx';
import { useBranches } from '../sell/sellHooks.js';

function SellOption({ title, ticks, to, button, buttonClass }) {
  return (
    <div className="max-md:text-left">
      <h3 className="font-heading text-[19px]">{title}</h3>
      <TickList items={ticks} className="mt-3" />
      <Link to={to} className={`site-btn mt-6 min-h-[46px] px-7 text-[18px] ${buttonClass}`}>
        {button}
      </Link>
    </div>
  );
}

export function SellBox() {
  return (
    <Band className="py-[60px] max-sm:pt-14">
      <div className="relative border border-line px-7 pt-12 pb-8 max-sm:px-4">
        <h2 className="absolute -top-4 left-1/2 w-max max-w-[calc(100%-24px)] -translate-x-1/2 bg-white px-5 text-center font-heading text-[24px] leading-8 text-ink max-sm:-top-7 max-sm:px-2 max-sm:text-[20px] max-sm:leading-7">
          Sell Your Car to AK Motors and Get the Best Price
        </h2>
        <div className="grid gap-x-10 gap-y-7 max-sm:pt-4 md:grid-cols-[1fr_40px_0.95fr]">
          <SellOption
            title="Sell Your Car to Us!"
            ticks={[
              'Send the details in 3 easy steps',
              'The branch you choose replies to you',
              'Follow your request in your account',
            ]}
            to="/sell"
            button="Sell Your Car"
            buttonClass="site-btn-accent"
          />
          <div className="relative flex items-center justify-center max-md:hidden">
            <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-line" />
            <span className="relative bg-white py-2 font-heading text-[22px] font-bold text-[#8a8a8a]">
              OR
            </span>
          </div>
          <SellOption
            title="Get It Inspected First"
            ticks={[
              'Know the real condition before you sell',
              `A ${INSPECTION_POINTS}-point report for your own car`,
              'Read, print or download the report',
            ]}
            to="/book-inspection"
            button="Book an Inspection"
            buttonClass="site-btn-dark"
          />
        </div>
      </div>
    </Band>
  );
}

const OFFERINGS = [
  { name: 'Sell Your Car', to: '/sell', src: civic, Icon: Banknote },
  { name: 'Car Inspection', to: '/book-inspection', src: crown, Icon: ClipboardCheck },
  { name: 'Inspected Used Cars', to: '/cars', src: crown, Icon: BadgeCheck },
  { name: 'Test Drive at a Branch', to: '/cars', src: civic, Icon: KeyRound },
];

export function Offerings() {
  return (
    <Band>
      <SectionHead title="AK Motors Offerings" />
      <ul className="grid gap-5 md:grid-cols-2 max-sm:gap-3">
        {OFFERINGS.map((offering) => {
          const Icon = offering.Icon;
          return (
            <li key={offering.name}>
              <Link
                to={offering.to}
                className="group flex min-h-[105px] items-center gap-5 border border-line px-5 py-3 hover:border-[#b5b5b5]"
              >
                <span className="relative w-[120px] shrink-0 pt-3">
                  <img src={offering.src} alt="" loading="lazy" />
                  <span className="absolute top-0 left-0 flex size-8 items-center justify-center rounded-full bg-plate text-white">
                    <Icon aria-hidden="true" className="size-4.5" />
                  </span>
                </span>
                <span className="self-start pt-2.5 font-heading text-[15px] font-bold">
                  <span className="block text-plate">AK Motors</span>
                  <span className="block text-[16px] text-ink uppercase group-hover:text-petrol">
                    {offering.name}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Band>
  );
}

const BRANCH_PHOTOS = [showroomWorkshop, showroomLounge];

export function Branches() {
  const branchesQuery = useBranches();
  let branches = [];
  if (branchesQuery.data) {
    branches = branchesQuery.data;
  }
  if (branches.length === 0) return null;

  return (
    <Band isGrey id="branches">
      <SectionHead title="Visit Our Branches" />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {branches.map((branch, place) => (
          <li key={branch.id} className="site-box overflow-hidden">
            <img
              src={BRANCH_PHOTOS[place % BRANCH_PHOTOS.length]}
              alt=""
              loading="lazy"
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-3.5">
              <h3 className="font-heading text-[16px]">
                {branch.name}, {branch.city}
              </h3>
              {branch.address && (
                <p className="mt-1 flex items-start gap-1.5 text-muted">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  {branch.address}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Band>
  );
}
