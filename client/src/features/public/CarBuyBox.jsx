import { Download, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { TickList } from '../../components/site/parts.jsx';
import { apiUrl } from '../../lib/api.js';
import { TestDriveButton } from '../appointments/BookTestDrive.jsx';

// The box on the right: price, rating and the test drive button.
export function PriceBox({ car, price, rating, report, contactRef, onOpenTestDrive }) {
  // Only what is true: a car without a report gets no "inspected" line.
  const trustPoints = [];
  if (report) {
    trustPoints.push('Inspected by AK Motors');
    if (report.documentsVerified) {
      trustPoints.push('Documents checked');
    }
  }

  return (
    <div className="site-box">
      <div className="px-5 py-5 text-center">
        <p className="font-heading text-[24px] leading-7 font-bold text-plate">{price}</p>
        {rating !== null && (
          <>
            <p className="mt-1">
              Inspection rating: <b className="font-heading">{rating}/10</b>
            </p>
            <Link
              to={`/cars/${car.id}/inspection-report`}
              className="site-btn site-btn-accent mt-4 min-h-[43px] w-full font-heading text-[15px] font-bold"
            >
              View Inspection Report
            </Link>
          </>
        )}
      </div>
      {trustPoints.length > 0 && (
        <div className="border-t border-line px-5 py-4">
          <TickList items={trustPoints} />
        </div>
      )}
      <div ref={contactRef} className="space-y-4 border-t border-line px-5 py-5">
        <TestDriveButton
          onOpen={onOpenTestDrive}
          className="site-btn-outline min-h-[46px] w-full rounded-[5px] text-[18px]"
        />
      </div>
    </div>
  );
}

export function SellerBox({ car }) {
  const addressParts = [];
  if (car.branchAddress) {
    addressParts.push(car.branchAddress);
  }
  if (car.branchCity) {
    addressParts.push(car.branchCity);
  }

  return (
    <section className="site-box text-center">
      <h2 className="border-b border-line py-[15px] font-body text-[18px]">Seller Details</h2>
      <div className="px-5 py-6 leading-6">
        <p className="font-heading text-[16px] font-bold">AK Motors, {car.branchName}</p>
        <p>{addressParts.join(', ')}</p>
        <Link
          to={`/cars?city=${encodeURIComponent(car.branchCity)}`}
          className="site-link mt-2 inline-block"
        >
          View all cars in {car.branchCity}
        </Link>
      </div>
    </section>
  );
}

const TIPS = [
  'See the car at our branch',
  'Read the inspection report before you buy',
  'Pay only at the branch, and take a receipt',
];

export function SafetyTips() {
  return (
    <section className="site-box px-5 py-5">
      <h2 className="font-heading text-[16px] font-bold">Safety tips for transaction</h2>
      <ol className="mt-2 ml-5 list-decimal leading-5">
        {TIPS.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ol>
    </section>
  );
}

export function ShareButtons({ car, name, report }) {
  const [isCopied, setIsCopied] = useState(false);
  const linkClasses = 'site-link inline-flex cursor-pointer items-center gap-2 py-1 text-[14px]';

  let shareText = 'Share This Car';
  if (isCopied) {
    shareText = 'Link Copied';
  }

  async function share() {
    const url = window.location.origin + window.location.pathname;

    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
      } catch {
        // Closing the share window is an error for the browser, but not for the person.
      }
      return;
    }

    await navigator.clipboard.writeText(url);
    setIsCopied(true);
  }

  return (
    <div className="flex flex-col items-start gap-1 px-1">
      {report && (
        <a
          href={apiUrl(`/vehicles/${car.id}/inspection-report/pdf`)}
          download
          className={linkClasses}
        >
          <Download aria-hidden="true" className="size-4" />
          Download Inspection Report
        </a>
      )}
      <button type="button" onClick={share} className={linkClasses}>
        <Share2 aria-hidden="true" className="size-4" />
        <span aria-live="polite">{shareText}</span>
      </button>
    </div>
  );
}

// The bar shows when the buttons on the right are out of sight; on a phone always.
export function StickyBar({ name, price, rating, car, isRaised, testDriveButton }) {
  let positionClass = 'translate-y-full';
  if (isRaised) {
    positionClass = '';
  }

  return (
    <div
      inert={!isRaised}
      data-buy-bar
      className={`fixed inset-x-0 bottom-0 z-20 bg-petrol text-white transition-transform duration-200 motion-reduce:transition-none print:hidden ${positionClass}`}
    >
      <div className="site-container flex items-center gap-6 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2.5 font-heading text-[16px] font-bold max-sm:justify-between">
            <span className="truncate">{name}</span>
            {rating !== null && (
              <span className="shrink-0 rounded-full bg-plate px-2.5 py-0.5 font-body text-[12px] font-normal max-sm:hidden">
                Inspected {rating}/10
              </span>
            )}
            <span className="shrink-0 sm:hidden">{price}</span>
          </p>
          <div className="mt-2 grid auto-cols-fr grid-flow-col gap-5 max-sm:gap-2">
            {testDriveButton}
          </div>
        </div>
        <p className="w-[230px] border-l border-white/20 py-3 pl-6 text-center max-md:hidden">
          <b className="block font-heading text-[18px]">{price}</b>
          {car.branchName}, {car.branchCity}
        </p>
      </div>
    </div>
  );
}
