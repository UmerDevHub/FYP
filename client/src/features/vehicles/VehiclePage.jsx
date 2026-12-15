import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Toast } from '../../components/feedback.jsx';
import { TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import { ConfirmDialog } from '../../components/staff/FormParts.jsx';
import { RowMenu } from '../../components/staff/Menu.jsx';
import PageHeader, { Facts } from '../../components/staff/PageHeader.jsx';
import Section from '../../components/staff/Section.jsx';
import ViewTabs from '../../components/staff/ViewTabs.jsx';
import { useListParams } from '../../components/staff/useListParams.js';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { formatPrice } from '../../lib/format.js';
import ChangePrice from './ChangePrice.jsx';
import ConfirmExistingStock from './ConfirmExistingStock.jsx';
import CostSection from './CostSection.jsx';
import DocumentsSection from './DocumentsSection.jsx';
import ListingPhotos from './ListingPhotos.jsx';
import { vehicleName } from './stock.js';
import VehicleEditForm from './VehicleEditForm.jsx';
import VehicleHistory from './VehicleHistory.jsx';
import { useDeleteVehicle, useStaffVehicle } from './vehicleHooks.js';

const LIST = '/staff/vehicles';
const BACK = { to: LIST, label: 'Vehicles' };

function DeleteListing({ vehicle, onClose }) {
  const navigate = useNavigate();
  const deleteVehicle = useDeleteVehicle(vehicle.id);
  return (
    <ConfirmDialog
      title="Delete this listing?"
      text={`The ${vehicleName(vehicle)}, ${vehicle.registrationNo}, leaves every list and the website. Its history is kept.`}
      confirmLabel="Delete listing"
      isDanger
      mutation={deleteVehicle}
      onClose={onClose}
      onConfirm={() =>
        deleteVehicle.mutate(undefined, {
          onSuccess: () => navigate(LIST, { state: { message: 'Listing deleted.' } }),
        })
      }
    />
  );
}

export default function VehiclePage() {
  const { vehicleId } = useParams();
  const { user } = useAuth();
  const query = useStaffVehicle(vehicleId);
  const { get, change } = useListParams({ key: '', isDown: false });
  const [isDeleting, setIsDeleting] = useState(false);
  const [message, setMessage] = useState(null);

  if (query.isPending || query.isError) {
    return (
      <div>
        <title>Vehicle | AK Motors</title>
        <PageHeader title="Vehicle" back={BACK} />
        <div className="ws-card">
          {query.isPending ? (
            <TableSkeleton label="Loading the vehicle." />
          ) : (
            <TableError message={query.error.message} onRetry={query.refetch} />
          )}
        </div>
      </div>
    );
  }

  const vehicle = query.data;
  const canEdit = user.role === ROLE.SALES_STAFF;
  const isManager = user.role === ROLE.BRANCH_MANAGER;
  const isForSale = vehicle.status === VEHICLE_STATUS.READY_FOR_SALE;
  const isInRepair = vehicle.status === VEHICLE_STATUS.RECONDITIONING;
  const canConfirm = vehicle.isExistingStock && vehicle.status === VEHICLE_STATUS.RECEIVED;

  const tabs = [
    { id: 'photos', label: 'Photos', count: vehicle.photos.length },
    ...(canEdit ? [{ id: 'details', label: 'Details' }] : []),
    { id: 'documents', label: 'Documents' },
    ...(isManager ? [{ id: 'cost', label: 'Cost' }] : []),
    { id: 'history', label: 'History' },
  ];
  const tab = tabs.some((item) => item.id === get('tab')) ? get('tab') : 'photos';

  return (
    <div>
      <title>{`${vehicleName(vehicle)} | AK Motors`}</title>
      <PageHeader
        title={vehicleName(vehicle)}
        back={BACK}
        actions={
          <>
            {isManager && isForSale && <ChangePrice vehicle={vehicle} onSaved={setMessage} />}
            {isManager && canConfirm && (
              <ConfirmExistingStock vehicle={vehicle} onSaved={setMessage} />
            )}
            {isManager && isInRepair && (
              <Link to={`${LIST}/${vehicle.id}/repairs`} className="ws-button min-h-target!">
                Repairs
              </Link>
            )}
            {canEdit && (
              <RowMenu
                label="More for this vehicle"
                items={[
                  { label: 'Delete listing', isDanger: true, onSelect: () => setIsDeleting(true) },
                ]}
              />
            )}
          </>
        }
      >
        <Facts>
          <span>{vehicle.registrationNo}</span>
          <VehicleStatusBadge status={vehicle.status} />
          {vehicle.isExistingStock && <span>Existing stock</span>}
          <span className={vehicle.sellingPrice ? 'font-medium text-petrol tabular-nums' : ''}>
            {formatPrice(vehicle.sellingPrice) || 'No price yet'}
          </span>
        </Facts>
      </PageHeader>

      <div className="mb-5 [&>div]:p-0">
        <ViewTabs
          label="Parts of the vehicle page"
          views={tabs}
          current={tab}
          onChoose={(id) => change({ tab: id })}
        />
      </div>

      {tab === 'photos' && <ListingPhotos vehicle={vehicle} canEdit={canEdit} />}
      {tab === 'details' && (
        <Section title="Vehicle details" text="Buyers see these on the website">
          <VehicleEditForm vehicle={vehicle} onSaved={setMessage} />
        </Section>
      )}
      {tab === 'documents' && <DocumentsSection vehicleId={vehicle.id} canEdit={canEdit} />}
      {tab === 'cost' && <CostSection vehicleId={vehicle.id} />}
      {tab === 'history' && <VehicleHistory vehicleId={vehicle.id} />}

      {isDeleting && <DeleteListing vehicle={vehicle} onClose={() => setIsDeleting(false)} />}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
