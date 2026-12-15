import { useState } from 'react';
import PhotoUpload from '../../components/PhotoUpload.jsx';
import { TableEmpty } from '../../components/staff/DataTable.jsx';
import { ConfirmDialog } from '../../components/staff/FormParts.jsx';
import Section from '../../components/staff/Section.jsx';
import { vehicleName } from './stock.js';
import { useChooseCover, useRemovePhoto, useUploadListingPhoto } from './vehicleHooks.js';

export default function ListingPhotos({ vehicle, canEdit }) {
  const uploadPhoto = useUploadListingPhoto(vehicle.id);
  const removePhoto = useRemovePhoto(vehicle.id);
  const chooseCover = useChooseCover(vehicle.id);
  const [photoToRemove, setPhotoToRemove] = useState(null);

  function closeDialog() {
    removePhoto.reset();
    setPhotoToRemove(null);
  }

  return (
    <Section title="Listing photos" text="The cover is the first picture buyers see">
      {vehicle.photos.length === 0 && (
        <TableEmpty message="No photos yet. The first photo becomes the cover." />
      )}
      {chooseCover.isError && (
        <p role="alert" className="mb-3 text-(length:--ws-note) text-fail">
          {chooseCover.error.message}
        </p>
      )}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {vehicle.photos.map((photo, index) => (
          <li key={photo.id} className="flex flex-col gap-2">
            <img
              src={`/api/uploads/${photo.filePath}`}
              alt={`${vehicleName(vehicle)}, photo ${index + 1}`}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-control border border-line object-cover"
            />
            <div className="flex min-h-8 flex-wrap items-center justify-between gap-2 text-(length:--ws-note)">
              {photo.isCover && <span className="font-medium text-petrol">Cover photo</span>}
              {!photo.isCover && canEdit && (
                <button
                  type="button"
                  aria-label={`Make photo ${index + 1} the cover`}
                  disabled={chooseCover.isPending}
                  onClick={() => chooseCover.mutate(photo.id)}
                  className="ws-button"
                >
                  Make cover
                </button>
              )}
              {canEdit && (
                <button
                  type="button"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => setPhotoToRemove(photo)}
                  className="ws-button"
                >
                  Remove
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {canEdit && <PhotoUpload uploadPhoto={uploadPhoto} />}
      {photoToRemove && (
        <ConfirmDialog
          title="Remove this photo?"
          text="The photo is deleted and cannot be brought back."
          confirmLabel="Remove photo"
          isDanger
          mutation={removePhoto}
          onClose={closeDialog}
          onConfirm={() => removePhoto.mutate(photoToRemove.id, { onSuccess: closeDialog })}
        />
      )}
    </Section>
  );
}
