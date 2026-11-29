import { LIMITS } from '@v360/shared/constants';
import PhotoUpload from '../../components/PhotoUpload.jsx';
import { useUploadPhoto } from './inspectionHooks.js';

// FR-IN-05: the photos of the inspection, and (while it can be changed) a way to add one.
export default function PhotosSection({ inspection, isEditable }) {
  const uploadPhoto = useUploadPhoto(inspection.id);

  return (
    <section className="mt-8">
      <h2 className="text-section">Photos</h2>
      <p className="mt-1 text-muted">
        {inspection.photos.length} added. At least {LIMITS.MIN_INSPECTION_PHOTOS} are needed to
        submit.
      </p>
      {inspection.photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {inspection.photos.map((photo) => (
            <li key={photo.id}>
              <img
                src={`/api/uploads/${photo.filePath}`}
                alt={photo.caption || 'Inspection photo'}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-control border border-line object-cover"
              />
              {photo.caption && <p className="mt-1 text-small">{photo.caption}</p>}
            </li>
          ))}
        </ul>
      )}
      {isEditable && <PhotoUpload uploadPhoto={uploadPhoto} hasCaption />}
    </section>
  );
}
