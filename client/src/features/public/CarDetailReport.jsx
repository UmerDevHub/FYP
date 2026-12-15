import { getRating, makeSections } from '@v360/shared/inspectionScore';
import { Link } from 'react-router';
import { resolveCarGalleryPhotos } from '../../lib/carPhoto.js';
import { formatDate, formatMileage } from '../../lib/format.js';
import { SummaryBox } from '../report/ReportParts.jsx';

// The short inspection report on the car page. The full report has its own page.
export default function CarDetailReport({ car, report }) {
  const rating = getRating(report.results);

  // Sections that could not be counted are left out of the summary.
  const sections = [];
  for (const section of makeSections(report.results)) {
    if (section.percent !== null) {
      sections.push(section);
    }
  }

  const photos = resolveCarGalleryPhotos({ ...car, photos: report.photos });

  let documentsText = 'Documents not checked';
  if (report.documentsVerified) {
    documentsText = 'Documents checked';
  }

  let damageText = 'The inspector wrote no damage notes.';
  if (report.damageNotes) {
    damageText = report.damageNotes;
  }

  return (
    <div>
      <h2 className="site-heading">Inspection Report</h2>
      <p className="mt-2 text-muted">
        Inspected on {formatDate(report.inspectedAt)}. {formatMileage(report.mileageKm)}.{' '}
        {documentsText}.{report.inspectorName && <> Inspector: {report.inspectorName}.</>}
      </p>

      <div className="mt-5">
        <SummaryBox sections={sections} rating={rating} />
      </div>

      <h3 className="mt-6 font-heading text-[16px] font-bold">Damage and Repaint</h3>
      <p className="mt-2 leading-5">{damageText}</p>

      {photos.length > 0 && (
        <>
          <h3 className="mt-6 font-heading text-[16px] font-bold">Inspection Photos</h3>
          <ul className="mt-2 grid grid-cols-4 gap-2 max-sm:grid-cols-2">
            {photos.map((photo) => {
              let src = `/api/uploads/${photo.filePath}`;
              if (photo.src) {
                src = photo.src;
              }
              let alt = 'Inspection photo';
              if (photo.caption) {
                alt = photo.caption;
              }

              return (
                <li key={photo.id}>
                  <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    className="aspect-[4/3] w-full border border-line bg-[#f4f4f4] object-contain"
                  />
                  {photo.caption && <p className="mt-1 text-[12px] text-muted">{photo.caption}</p>}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <Link
        to={`/cars/${car.id}/inspection-report`}
        className="site-btn site-btn-accent mt-6 min-h-[43px] font-heading font-bold"
      >
        View Full Inspection Report
      </Link>
    </div>
  );
}
