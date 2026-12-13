import { hasPanelChecks } from '@v360/shared/carDiagram';
import { getRating, makeSections } from '@v360/shared/inspectionScore';
import { CarFront, Printer, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import BrandLogo from '../../components/BrandLogo.jsx';
import PercentBar from '../../components/site/PercentBar.jsx';
import PhotoViewer from '../../components/site/PhotoViewer.jsx';
import { resolveCarGalleryPhotos } from '../../lib/carPhoto.js';
import CarDiagram from './CarDiagram.jsx';
import ReportSections from './ReportSections.jsx';

const BAR_BUTTON = 'site-btn min-h-8 gap-1.5 rounded-[2px] px-3 py-1 text-[14px]';

// Print Report prints everything. Print Summary leaves out the parts marked data-full-report
// (app/site.css).
function printReport(isSummary) {
  const root = document.documentElement;
  root.classList.toggle('print-summary', isSummary);
  window.addEventListener('afterprint', () => root.classList.remove('print-summary'), {
    once: true,
  });
  window.print();
}

const PHOTO_COUNT = 6;

// One large photo and up to five small ones. The last one says how many more there are.
function PhotoWall({ photos, onOpen }) {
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
  const lastSpan = { 4: 'col-span-3', 5: 'col-span-2' }[shown.length] ?? '';

  return (
    <ul className="grid grid-cols-3 gap-1">
      {shown.map((photo, place) => {
        const isLast = place === shown.length - 1;
        const span = place === 0 ? 'col-span-2 row-span-2' : isLast ? lastSpan : '';
        return (
          <li key={photo.id} className={`relative ${span}`}>
            <button
              type="button"
              aria-label={`Open photo ${place + 1}${photo.caption ? `: ${photo.caption}` : ''}`}
              onClick={() => onOpen(place)}
              className="block size-full cursor-zoom-in"
            >
              <img
                src={photo.src}
                alt=""
                className={`size-full object-cover ${
                  place > 0 && lastSpan && isLast
                    ? 'max-h-[186px] print:max-h-[120px]'
                    : 'aspect-[6/5]'
                }`}
              />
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

const RADIUS = 96;
const AROUND = 2 * Math.PI * RADIUS;

function RatingRing({ rating }) {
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
          <b className="font-heading">{rating ?? '-'}</b> /10
        </span>
      </p>
    </div>
  );
}

function ReportAge({ inspectedAt }) {
  const days = Math.floor((Date.now() - new Date(inspectedAt).getTime()) / (24 * 60 * 60 * 1000));
  if (days < 1) return null;
  return (
    <p className="mx-auto mt-5 max-w-[310px] text-[15px] leading-[21px] text-[#8f4d12]">
      <TriangleAlert aria-hidden="true" className="mr-1.5 inline size-5 align-[-4px]" />
      This report is <b>{days}</b> {days === 1 ? 'day' : 'days'} old.{' '}
      <span className="print:hidden">
        For the latest report,{' '}
        <Link to="/book-inspection" className="site-link underline">
          Get It Inspected
        </Link>{' '}
        again.
      </span>
    </p>
  );
}

function DetailsGrid({ facts }) {
  return (
    <section>
      <h2 className="site-heading">Car Details</h2>
      <dl className="mt-8 grid grid-cols-4 gap-x-4 gap-y-7 max-md:grid-cols-2 max-sm:mt-5 max-sm:gap-y-5 print:mt-4 print:grid-cols-4 print:gap-y-3">
        {facts
          .filter(({ value }) => value)
          .map(({ Icon, label, value }) => (
            <div key={label} className="flex items-start gap-2.5">
              <Icon
                aria-hidden="true"
                className="mt-0.5 size-[22px] shrink-0 text-[#a5a5a5]"
                strokeWidth={1.25}
              />
              <div className="min-w-0">
                <dt className="text-muted">{label}</dt>
                <dd className="font-heading text-[15px] font-bold [overflow-wrap:anywhere]">
                  {value}
                </dd>
              </div>
            </div>
          ))}
      </dl>
    </section>
  );
}

function SummaryBox({ sections, rating }) {
  return (
    <section
      data-print-colours
      className="break-inside-avoid border border-dashed border-[#e0a77f] bg-[#fffcf9] px-[14px] py-7 print:py-4"
    >
      <h2 className="flex justify-between gap-3 font-heading text-[16px] font-bold text-petrol">
        Summary
        <span>Overall Rating:&ensp;{rating ?? '-'}/10</span>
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

function Comments({ text }) {
  const [isOpen, setIsOpen] = useState(false);
  const isLong = text.length > LONG_COMMENT;
  return (
    <section className="border border-[#f0d3bd] bg-[#fffaf5] px-[14px] py-4 text-[15px] leading-6 text-[#8f4d12]">
      <p className={isLong && !isOpen ? 'line-clamp-2 print:line-clamp-none' : ''}>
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
          {isOpen ? 'Show Less' : 'Show More'}
        </button>
      )}
    </section>
  );
}

// The tinted band with three white cards. cards: [{ Icon, name, text, to }]
function NextSteps({ title, cards }) {
  return (
    <section className="mt-2.5 bg-plate-tint px-[18px] pt-5 pb-[18px] max-sm:px-4 print:hidden">
      <h2 className="font-heading text-[16px] font-bold text-ink">{title}</h2>
      <ul className="mt-2.5 grid grid-cols-3 gap-3.5 max-sm:grid-cols-1">
        {cards.map(({ Icon, name, text, to }) => (
          <li key={name}>
            <Link
              to={to}
              className="flex h-full flex-col items-center rounded-[4px] bg-white px-4 py-5 text-center hover:text-plate"
            >
              <Icon aria-hidden="true" className="size-11 text-plate" strokeWidth={1.25} />
              <span className="mt-3 font-heading text-[15px] font-bold">{name}</span>
              <span className="mt-1 text-[13px] text-muted">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// The whole inspection report on the screen, and on paper. Used for a car that is for sale and for
// the customer's own car.
// report: { inspectedAt, damageNotes, results, photos }. facts: [{ Icon, label, value }].
// renderButtons(className): what stands beside the two print buttons. nextSteps: the band under
// the car picture.
export default function ReportView({ title, report, facts, renderButtons, phone, nextSteps }) {
  const [viewerPlace, setViewerPlace] = useState(null);
  const photos = resolveCarGalleryPhotos(report);
  const rating = getRating(report.results);
  const sections = makeSections(report.results).filter((section) => section.percent !== null);

  return (
    <div className="mx-auto w-full max-w-[1000px] py-10 max-sm:py-4 print:py-0">
      <div className="bg-white">
        <div className="flex flex-wrap items-center justify-end gap-1 border-b border-line px-5 py-2.5 max-sm:grid max-sm:grid-cols-2 max-sm:gap-2 max-sm:px-4 print:hidden">
          <button
            type="button"
            onClick={() => printReport(false)}
            className={`${BAR_BUTTON} site-btn-dark`}
          >
            <Printer aria-hidden="true" className="size-4" />
            Print Report
          </button>
          <button
            type="button"
            onClick={() => printReport(true)}
            className={`${BAR_BUTTON} site-btn-dark`}
          >
            <Printer aria-hidden="true" className="size-4" />
            Print Summary
          </button>
          {renderButtons(BAR_BUTTON)}
        </div>

        <header className="grid grid-cols-[200px_1fr_200px] items-center border-b border-line px-5 py-6 max-sm:grid-cols-1 max-sm:gap-3 max-sm:py-4 print:py-3">
          <BrandLogo tone="dark" className="h-[72px] w-auto max-sm:mx-auto max-sm:h-14" />
          <div className="text-center">
            <h1 className="site-title">Car Inspection Report</h1>
            {phone && <p>For Help: {phone}</p>}
          </div>
        </header>

        <div className="space-y-8 px-10 pt-5 pb-8 max-sm:space-y-6 max-sm:px-4 print:space-y-4 print:px-0">
          <div className="grid grid-cols-[528px_1fr] gap-8 max-md:grid-cols-1 print:grid-cols-[1.3fr_1fr]">
            <PhotoWall photos={photos} onOpen={setViewerPlace} />
            <div className="pt-3 text-center">
              <h2 className="site-heading">{title}</h2>
              <p className="mt-1.5 text-[15px] text-muted">
                AK Motors {report.results.length} Points Report
              </p>
              <div className="mt-[60px] max-md:mt-6 print:mt-4">
                <RatingRing rating={rating} />
              </div>
              <ReportAge inspectedAt={report.inspectedAt} />
            </div>
          </div>

          <DetailsGrid facts={facts} />
          <SummaryBox sections={sections} rating={rating} />
          {report.damageNotes && <Comments text={report.damageNotes} />}
          {hasPanelChecks(report.results) && <CarDiagram results={report.results} />}
        </div>
      </div>

      {nextSteps && <NextSteps {...nextSteps} />}

      <ReportSections results={report.results} photos={photos} onOpenPhoto={setViewerPlace} />

      <section className="site-box px-4 py-5 text-[13px] leading-[19px] print:mt-4">
        <h2 className="font-heading text-[15px] font-bold text-ink">Disclaimer:</h2>
        {phone && (
          <p className="mt-2.5">
            If you have a question about this inspection, please call {phone}.
          </p>
        )}
        <p className="mt-2.5">
          This report describes the car on the day of the inspection. It covers only the parts that
          could be seen and tested that day, and the mileage is the reading of the odometer. The
          condition can change after the inspection, so look at the car again before you buy it.
        </p>
      </section>

      <PhotoViewer
        photos={photos}
        place={viewerPlace}
        onMove={setViewerPlace}
        onClose={() => setViewerPlace(null)}
        carName={title}
      />
    </div>
  );
}
