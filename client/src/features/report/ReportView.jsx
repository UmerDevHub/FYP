import { hasPanelChecks } from '@v360/shared/carDiagram';
import { getRating, makeSections } from '@v360/shared/inspectionScore';
import { Printer } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import BrandLogo from '../../components/BrandLogo.jsx';
import PhotoViewer from '../../components/site/PhotoViewer.jsx';
import { resolveCarGalleryPhotos } from '../../lib/carPhoto.js';
import CarDiagram from './CarDiagram.jsx';
import ReportSections from './ReportSections.jsx';
import {
  Comments,
  DetailsGrid,
  PhotoWall,
  RatingRing,
  ReportAge,
  SummaryBox,
} from './ReportParts.jsx';

const BAR_BUTTON = 'site-btn min-h-8 gap-1.5 rounded-[2px] px-3 py-1 text-[14px]';

// Print Summary leaves out the parts marked data-full-report (app/site.css).
function printReport(isSummary) {
  const root = document.documentElement;
  root.classList.toggle('print-summary', isSummary);
  window.addEventListener('afterprint', () => root.classList.remove('print-summary'), {
    once: true,
  });
  window.print();
}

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

// report: { inspectedAt, damageNotes, results, photos }. facts: [{ Icon, label, value }].
// renderButtons(className): beside the print buttons. nextSteps: the band under the picture.
export default function ReportView({ title, report, facts, renderButtons, nextSteps }) {
  const [viewerPlace, setViewerPlace] = useState(null);
  const photos = resolveCarGalleryPhotos(report);
  const rating = getRating(report.results);

  // Sections that could not be counted are left out of the summary.
  const sections = [];
  for (const section of makeSections(report.results)) {
    if (section.percent !== null) {
      sections.push(section);
    }
  }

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
