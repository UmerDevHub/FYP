import { ROLE } from '@v360/shared/constants';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import PhotoUpload from '../../components/PhotoUpload.jsx';
import { Dialog, Toast } from '../../components/feedback.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Button, Spinner } from '../../components/ui.jsx';
import { PlateBadge, PriceTag } from '../../components/vehicle.jsx';
import VehicleEditForm from './VehicleEditForm.jsx';
import VehicleHistory from './VehicleHistory.jsx';
import { useDeleteVehicle, useStaffVehicle, useUploadListingPhoto } from './vehicleHooks.js';

function ListingPhotos({ vehicle, canEdit }) {
  const uploadPhoto = useUploadListingPhoto(vehicle.id);

  return (
    <section className="mt-8">
      <h2 className="text-section">Listing photos</h2>
      {vehicle.photos.length === 0 && (
        <p className="mt-2 text-muted">
          No photos yet. The first photo becomes the cover in the public list.
        </p>
      )}
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {vehicle.photos.map((photo) => (
          <li key={photo.id}>
            <img
              src={`/api/uploads/${photo.filePath}`}
              alt={`${vehicle.make} ${vehicle.model}`}
              loading="lazy"
              className="aspect-[4/3] w-full border border-line object-cover"
            />
            {photo.isCover && <p className="mt-1 text-small">Cover photo</p>}
          </li>
        ))}
      </ul>
      {canEdit && <PhotoUpload uploadPhoto={uploadPhoto} />}
    </section>
  );
}

// FR-SS-04: a soft delete, after the person confirms it.
function DeleteListing({ vehicle }) {
  const navigate = useNavigate();
  const deleteVehicle = useDeleteVehicle(vehicle.id);
  const [isOpen, setIsOpen] = useState(false);

  function confirmDelete() {
    deleteVehicle.mutate(undefined, { onSuccess: () => navigate('/staff/vehicles') });
  }

  return (
    <section className="mt-8 border-t border-line pt-6">
      <Button variant="danger" onClick={() => setIsOpen(true)}>
        Delete listing
      </Button>
      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} title="Delete this listing?">
        <p>The car leaves every list. Its history is kept.</p>
        {deleteVehicle.isError && (
          <p role="alert" className="mt-4 font-semibold text-fail">
            {deleteVehicle.error.message}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="danger" isBusy={deleteVehicle.isPending} onClick={confirmDelete}>
            Delete listing
          </Button>
          <Button variant="secondary" onClick={() => setIsOpen(false)}>
            Go back
          </Button>
        </div>
      </Dialog>
    </section>
  );
}

// UC-18 and UC-19: one car of the branch. Sales staff edit it; the manager reads it.
export default function VehiclePage() {
  const { vehicleId } = useParams();
  const { user } = useAuth();
  const vehicleQuery = useStaffVehicle(vehicleId);
  const [toastMessage, setToastMessage] = useState(null);

  if (vehicleQuery.isPending) {
    return (
      <p className="flex items-center gap-2 text-muted" role="status">
        <Spinner /> Loading the car.
      </p>
    );
  }
  if (vehicleQuery.isError) {
    return (
      <p role="alert" className="font-semibold text-fail">
        {vehicleQuery.error.message}
      </p>
    );
  }

  const vehicle = vehicleQuery.data;
  const canEdit = user.role === ROLE.SALES_STAFF;

  return (
    <div className="max-w-3xl">
      <h1 className="text-title">
        {vehicle.year} {vehicle.make} {vehicle.model}
      </h1>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <PlateBadge registrationNumber={vehicle.registrationNo} />
        <VehicleStatusBadge status={vehicle.status} />
        {vehicle.sellingPrice && <PriceTag price={vehicle.sellingPrice} />}
      </div>
      <ListingPhotos vehicle={vehicle} canEdit={canEdit} />
      {canEdit && (
        <section className="mt-8">
          <h2 className="text-section">Car details</h2>
          <VehicleEditForm vehicle={vehicle} onSaved={setToastMessage} />
        </section>
      )}
      <VehicleHistory vehicleId={vehicle.id} />
      {canEdit && <DeleteListing vehicle={vehicle} />}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
