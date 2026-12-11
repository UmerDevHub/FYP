import { LIMITS } from '@v360/shared/constants';
import { Camera } from 'lucide-react';
import PhotoUpload from '../../components/PhotoUpload.jsx';
import { useUploadPhoto } from './inspectionHooks.js';

// FR-IN-05: the photos of the inspection, and (while it can be changed) a way to add one.
export default function PhotosSection({ inspection, isEditable }) {
  const uploadPhoto = useUploadPhoto(inspection.id);

  return (
    <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-3">
        <h2 className="flex items-center gap-2 font-heading text-[16px] font-bold text-petrol">
          <Camera aria-hidden="true" className="size-4 shrink-0 text-petrol" />
          <span>Photos ({inspection.photos.length})</span>
        </h2>
        <p className="text-[13px] font-medium text-muted">
          {inspection.photos.length} added. At least {LIMITS.MIN_INSPECTION_PHOTOS} are needed to
          submit.
        </p>
      </div>
      {inspection.photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {inspection.photos.map((photo) => (
            <li
              key={photo.id}
              className="overflow-hidden rounded-xl border border-line bg-paper/45"
            >
              <img
                src={`/api/uploads/${photo.filePath}`}
                alt={photo.caption || 'Inspection photo'}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              {photo.caption && (
                <p className="px-2.5 py-2 text-[12.5px] font-medium text-ink">{photo.caption}</p>
              )}
            </li>
          ))}
        </ul>
      )}
      {isEditable && <PhotoUpload uploadPhoto={uploadPhoto} hasCaption />}
    </section>
  );
}
