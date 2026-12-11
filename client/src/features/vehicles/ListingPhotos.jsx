import { Camera, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import PhotoUpload from '../../components/PhotoUpload.jsx';
import { Dialog } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import { useChooseCover, useRemovePhoto, useUploadListingPhoto } from './vehicleHooks.js';

function PhotoActions({ vehicleId, photo, onRemove }) {
  const chooseCover = useChooseCover(vehicleId);

  return (
    <div className="flex flex-col gap-2 p-2.5">
      <div className="ws-row-actions flex flex-wrap gap-1.5">
        {!photo.isCover && (
          <Button
            variant="secondary"
            isBusy={chooseCover.isPending}
            onClick={() => chooseCover.mutate(photo.id)}
            className="min-h-[32px] flex-1 px-2 text-[12px] font-semibold"
          >
            <Star aria-hidden="true" className="size-3.5 shrink-0" />
            <span>Make cover</span>
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => onRemove(photo)}
          className="min-h-[32px] flex-1 border-fail/35 px-2 text-[12px] font-semibold text-fail! hover:bg-fail/10!"
        >
          <Trash2 aria-hidden="true" className="size-3.5 shrink-0" />
          <span>Remove</span>
        </Button>
      </div>
      {chooseCover.isError && (
        <p role="alert" className="text-[12px] font-semibold text-fail">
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
    <section className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-3">
        <h2 className="flex items-center gap-2 font-heading text-[16px] font-bold text-petrol">
          <Camera aria-hidden="true" className="size-4 shrink-0 text-petrol" />
          <span>Listing photos ({vehicle.photos.length})</span>
        </h2>
      </div>
      {vehicle.photos.length === 0 && (
        <p className="mt-4 rounded-xl border border-dashed border-line bg-paper/45 px-4 py-8 text-center text-[14px] text-muted">
          No photos yet. The first photo becomes the cover in the public list.
        </p>
      )}
      {vehicle.photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {vehicle.photos.map((photo) => (
            <li
              key={photo.id}
              className={`relative overflow-hidden rounded-xl bg-paper/45 ${
                photo.isCover ? 'border-2 border-plate shadow-2xs' : 'border border-line'
              }`}
            >
              {photo.isCover && (
                <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 rounded-md bg-plate px-2 py-0.5 font-heading text-[12px] font-bold text-ink shadow-2xs">
                  <Star aria-hidden="true" className="size-3 fill-ink" />
                  <span>Cover photo</span>
                </span>
              )}
              <img
                src={`/api/uploads/${photo.filePath}`}
                alt={`${vehicle.make} ${vehicle.model}`}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              {canEdit && (
                <PhotoActions vehicleId={vehicle.id} photo={photo} onRemove={setPhotoToRemove} />
              )}
            </li>
          ))}
        </ul>
      )}
      {canEdit && <PhotoUpload uploadPhoto={uploadPhoto} />}
      <Dialog
        isOpen={photoToRemove !== null}
        onClose={() => setPhotoToRemove(null)}
        title="Remove this photo?"
      >
        <p className="text-[14.5px] text-ink">The photo is deleted and cannot be brought back.</p>
        {removePhoto.isError && (
          <p role="alert" className="mt-4 text-[13px] font-semibold text-fail">
            {removePhoto.error.message}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            variant="danger"
            isBusy={removePhoto.isPending}
            onClick={confirmRemove}
            className="flex-1 sm:flex-none"
          >
            Remove photo
          </Button>
          <Button
            variant="secondary"
            onClick={() => setPhotoToRemove(null)}
            className="flex-1 sm:flex-none"
          >
            Go back
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
