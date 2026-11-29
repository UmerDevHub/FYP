import { useState } from 'react';
import PhotoUpload from '../../components/PhotoUpload.jsx';
import { Dialog } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import { useChooseCover, useRemovePhoto, useUploadListingPhoto } from './vehicleHooks.js';

function PhotoActions({ vehicleId, photo, onRemove }) {
  const chooseCover = useChooseCover(vehicleId);

  return (
    <div className="mt-2 flex flex-col items-start gap-2">
      {photo.isCover && <p className="text-small font-semibold">Cover photo</p>}
      {!photo.isCover && (
        <Button
          variant="secondary"
          isBusy={chooseCover.isPending}
          onClick={() => chooseCover.mutate(photo.id)}
        >
          Make cover
        </Button>
      )}
      <Button variant="secondary" onClick={() => onRemove(photo)}>
        Remove
      </Button>
      {chooseCover.isError && (
        <p role="alert" className="text-small font-semibold text-fail">
          {chooseCover.error.message}
        </p>
      )}
    </div>
  );
}

// FR-SS-03 and UC-18: add and remove photos, and choose the cover of the public list.
export default function ListingPhotos({ vehicle, canEdit }) {
  const uploadPhoto = useUploadListingPhoto(vehicle.id);
  const removePhoto = useRemovePhoto(vehicle.id);
  const [photoToRemove, setPhotoToRemove] = useState(null);

  function confirmRemove() {
    removePhoto.mutate(photoToRemove.id, { onSuccess: () => setPhotoToRemove(null) });
  }

  return (
    <section className="mt-8">
      <h2 className="text-section">Listing photos</h2>
      {vehicle.photos.length === 0 && (
        <p className="mt-2 text-muted">
          No photos yet. The first photo becomes the cover in the public list.
        </p>
      )}
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {vehicle.photos.map((photo) => (
          <li key={photo.id}>
            <img
              src={`/api/uploads/${photo.filePath}`}
              alt={`${vehicle.make} ${vehicle.model}`}
              loading="lazy"
              className="aspect-[4/3] w-full border border-line object-cover"
            />
            {canEdit && (
              <PhotoActions vehicleId={vehicle.id} photo={photo} onRemove={setPhotoToRemove} />
            )}
            {!canEdit && photo.isCover && <p className="mt-1 text-small">Cover photo</p>}
          </li>
        ))}
      </ul>
      {canEdit && <PhotoUpload uploadPhoto={uploadPhoto} />}
      <Dialog
        isOpen={photoToRemove !== null}
        onClose={() => setPhotoToRemove(null)}
        title="Remove this photo?"
      >
        <p>The photo is deleted and cannot be brought back.</p>
        {removePhoto.isError && (
          <p role="alert" className="mt-4 font-semibold text-fail">
            {removePhoto.error.message}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="danger" isBusy={removePhoto.isPending} onClick={confirmRemove}>
            Remove photo
          </Button>
          <Button variant="secondary" onClick={() => setPhotoToRemove(null)}>
            Go back
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
