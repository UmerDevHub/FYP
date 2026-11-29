import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Dialog, Toast } from '../../components/feedback.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Button } from '../../components/ui.jsx';
import { PlateBadge, PriceTag } from '../../components/vehicle.jsx';
import ChangePrice from './ChangePrice.jsx';
import CostSection from './CostSection.jsx';
import DocumentsSection from './DocumentsSection.jsx';
import ListingPhotos from './ListingPhotos.jsx';
import VehicleEditForm from './VehicleEditForm.jsx';
import VehicleHistory from './VehicleHistory.jsx';
import { useDeleteVehicle, useStaffVehicle } from './vehicleHooks.js';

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
    return <LoadingText>Loading the car.</LoadingText>;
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
  const canChangePrice =
    user.role === ROLE.BRANCH_MANAGER && vehicle.status === VEHICLE_STATUS.READY_FOR_SALE;

  return (
    <div className="max-w-3xl">
      <h1 className="text-title">
        {vehicle.year} {vehicle.make} {vehicle.model}
      </h1>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <PlateBadge registrationNumber={vehicle.registrationNo} />
        <VehicleStatusBadge status={vehicle.status} />
        {vehicle.sellingPrice && <PriceTag price={vehicle.sellingPrice} />}
        {canChangePrice && <ChangePrice vehicle={vehicle} onSaved={setToastMessage} />}
      </div>
      <ListingPhotos vehicle={vehicle} canEdit={canEdit} />
      {canEdit && (
        <section className="mt-8">
          <h2 className="text-section">Car details</h2>
          <VehicleEditForm vehicle={vehicle} onSaved={setToastMessage} />
        </section>
      )}
      <DocumentsSection vehicleId={vehicle.id} canEdit={canEdit} />
      {user.role === ROLE.BRANCH_MANAGER && <CostSection vehicleId={vehicle.id} />}
      <VehicleHistory vehicleId={vehicle.id} />
      {canEdit && <DeleteListing vehicle={vehicle} />}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
