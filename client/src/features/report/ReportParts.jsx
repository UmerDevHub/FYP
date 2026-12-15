import { CarFront, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import PercentBar from '../../components/site/PercentBar.jsx';

const PHOTO_COUNT = 6;

// One large photo and up to five small ones. The last one says how many more there are.
export function PhotoWall({ photos, onOpen }) {
  if (photos.length === 0) {
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 bg-[#ececec] text-muted">
        <CarFront aria-hidden="true" className="size-14 text-[#a5a5a5]" strokeWidth={1} />
        This report has no photos
      </div>
    );
  }

  const shown = photos.slice(0, PHOTO_COUNT);
  const moreCount = photos.length - shown.length;

  // Three small photos fit beside and under the large one in full rows; other counts leave a gap,
  // so the last photo fills what is left of its row.
  let lastSpan = '';
  if (shown.length === 4) {
    lastSpan = 'col-span-3';
  }
  if (shown.length === 5) {
    lastSpan = 'col-span-2';
  }

  return (
    <ul className="grid grid-cols-3 gap-1">
      {shown.map((photo, place) => {
        const isLast = place === shown.length - 1;

        let span = '';
        if (place === 0) {
          span = 'col-span-2 row-span-2';
        } else if (isLast) {
          span = lastSpan;
        }

        let label = `Open photo ${place + 1}`;
        if (photo.caption) {
          label = `${label}: ${photo.caption}`;
        }

        let imageShape = 'aspect-[6/5]';
        if (place > 0 && lastSpan && isLast) {
          imageShape = 'max-h-[186px] print:max-h-[120px]';
        }

        return (
          <li key={photo.id} className={`relative ${span}`}>
            <button
              type="button"
              aria-label={label}
              onClick={() => onOpen(place)}
              className="block size-full cursor-zoom-in"
            >
              <img src={photo.src} alt="" className={`size-full object-cover ${imageShape}`} />
              {moreCount > 0 && isLast && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[16px] text-white">
                  +{moreCount} Photos
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// A rating that could not be counted shows a dash.
function getRatingText(rating) {
  if (rating === null) {
    return '-';
  }
  return rating;
}

const RADIUS = 96;
const AROUND = 2 * Math.PI * RADIUS;

export function RatingRing({ rating }) {
  return (
    <div className="relative mx-auto size-[202px] print:size-[150px]">
      <svg viewBox="0 0 202 202" aria-hidden="true" className="size-full -rotate-90">
        <circle cx="101" cy="101" r={RADIUS} fill="none" stroke="#efefef" strokeWidth="9" />
        {rating > 0 && (
          <circle
            cx="101"
            cy="101"
            r={RADIUS}
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${(rating / 10) * AROUND} ${AROUND}`}
            className="stroke-plate"
          />
        )}
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center">
        Overall Rating
        <span className="mt-1 text-[30px] leading-9">
          <b className="font-heading">{getRatingText(rating)}</b> /10
        </span>
      </p>
    </div>
  );
}

export function ReportAge({ inspectedAt }) {
  const oneDay = 24 * 60 * 60 * 1000;
  const days = Math.floor((Date.now() - new Date(inspectedAt).getTime()) / oneDay);
  if (days < 1) return null;

  let dayWord = 'days';
  if (days === 1) {
    dayWord = 'day';
  }

  return (
    <p className="mx-auto mt-5 max-w-[310px] text-[15px] leading-[21px] text-[#8f4d12]">
      <TriangleAlert aria-hidden="true" className="mr-1.5 inline size-5 align-[-4px]" />
      This report is <b>{days}</b> {dayWord} old.
    </p>
  );
}

// facts: [{ Icon, label, value }]. A fact without a value is left out.
export function DetailsGrid({ facts }) {
  const shownFacts = [];
  for (const fact of facts) {
    if (fact.value) {
      shownFacts.push(fact);
    }
  }

  return (
    <section>
      <h2 className="site-heading">Car Details</h2>
      <dl className="mt-8 grid grid-cols-4 gap-x-4 gap-y-7 max-md:grid-cols-2 max-sm:mt-5 max-sm:gap-y-5 print:mt-4 print:grid-cols-4 print:gap-y-3">
        {shownFacts.map((fact) => {
          const Icon = fact.Icon;
          return (
            <div key={fact.label} className="flex items-start gap-2.5">
              <Icon
                aria-hidden="true"
                className="mt-0.5 size-[22px] shrink-0 text-[#a5a5a5]"
                strokeWidth={1.25}
              />
              <div className="min-w-0">
                <dt className="text-muted">{fact.label}</dt>
                <dd className="font-heading text-[15px] font-bold [overflow-wrap:anywhere]">
                  {fact.value}
                </dd>
              </div>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

export function SummaryBox({ sections, rating }) {
  return (
    <section
      data-print-colours
      className="break-inside-avoid border border-dashed border-[#e0a77f] bg-[#fffcf9] px-[14px] py-7 print:py-4"
    >
      <h2 className="flex justify-between gap-3 font-heading text-[16px] font-bold text-petrol">
        Summary
        <span>Overall Rating:&ensp;{getRatingText(rating)}/10</span>
      </h2>
      <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 px-3 max-sm:grid-cols-1 max-sm:px-0 print:grid-cols-2 print:gap-y-3">
        {sections.map((section) => (
          <li key={section.name}>
            <PercentBar
              name={section.name}
              percent={section.percent}
              nameClassName="text-[14px] text-muted uppercase"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

const LONG_COMMENT = 220;

export function Comments({ text }) {
  const [isOpen, setIsOpen] = useState(false);
  const isLong = text.length > LONG_COMMENT;

  let textClasses = '';
  if (isLong && !isOpen) {
    textClasses = 'line-clamp-2 print:line-clamp-none';
  }
  let buttonText = 'Show More';
  if (isOpen) {
    buttonText = 'Show Less';
  }

  return (
    <section className="border border-[#f0d3bd] bg-[#fffaf5] px-[14px] py-4 text-[15px] leading-6 text-[#8f4d12]">
      <p className={textClasses}>
        <TriangleAlert aria-hidden="true" className="mr-2 inline size-5 align-[-4px]" />
        <b className="font-heading">Inspector Comments:</b> {text}
      </p>
      {isLong && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="ml-auto block cursor-pointer font-heading text-[13px] font-bold text-plate hover:underline max-sm:min-h-11 print:hidden"
        >
          {buttonText}
        </button>
      )}
    </section>
  );
}
