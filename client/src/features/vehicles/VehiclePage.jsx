import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import {
  ArrowLeft,
  Camera,
  FileText,
  History,
  SlidersHorizontal,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Dialog, Toast } from '../../components/feedback.jsx';
import { VehicleStatusBadge } from '../../components/statusBadges.jsx';
import { Badge, Button } from '../../components/ui.jsx';
import { PlateBadge, PriceTag } from '../../components/vehicle.jsx';
import ChangePrice from './ChangePrice.jsx';
import ConfirmExistingStock from './ConfirmExistingStock.jsx';
import CostSection from './CostSection.jsx';
import DocumentsSection from './DocumentsSection.jsx';
import ListingPhotos from './ListingPhotos.jsx';
import VehicleEditForm from './VehicleEditForm.jsx';
import VehicleHistory from './VehicleHistory.jsx';
import { useDeleteVehicle, useStaffVehicle } from './vehicleHooks.js';
import { TAB_LIST, tabClass } from '../../components/tabs.js';

function VehicleSkeleton() {
  return (
    <div role="status" aria-label="Loading the car" className="max-w-4xl space-y-5">
      <span className="sr-only">Loading the car.</span>
      <div className="space-y-2">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-line/60" />
        <div className="h-7 w-48 animate-pulse rounded-lg bg-line/40" />
      </div>
      <div className="h-10 w-80 animate-pulse rounded-lg bg-line/40" />
      <div className="h-64 animate-pulse rounded-2xl border border-line bg-white p-5" />
    </div>
  );
}

// FR-SS-04: a soft delete, after the person confirms it.
function DeleteListing({ vehicle }) {
  const navigate = useNavigate();
  const deleteVehicle = useDeleteVehicle(vehicle.id);
  const [isOpen, setIsOpen] = useState(false);

  function closeDialog() {
    deleteVehicle.reset();
    setIsOpen(false);
  }

  function confirmDelete() {
    deleteVehicle.mutate(undefined, { onSuccess: () => navigate('/staff/vehicles') });
  }

  return (
    <section className="mt-6 flex justify-center border-t border-line pt-5">
      <Button
        variant="secondary"
        onClick={() => setIsOpen(true)}
        className="border-fail/35 text-fail hover:bg-fail/10"
      >
        <Trash2 aria-hidden="true" className="size-4 shrink-0" />
        <span>Delete listing</span>
      </Button>
      <Dialog isOpen={isOpen} onClose={closeDialog} title="Delete this listing?">
        <p className="text-[14.5px] text-ink">The car leaves every list. Its history is kept.</p>
        {deleteVehicle.isError && (
          <p role="alert" className="mt-4 text-[13px] font-semibold text-fail">
            {deleteVehicle.error.message}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            variant="danger"
            isBusy={deleteVehicle.isPending}
            onClick={confirmDelete}
            className="flex-1 sm:flex-none"
          >
            Delete listing
          </Button>
          <Button variant="secondary" onClick={closeDialog} className="flex-1 sm:flex-none">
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
  const [activeTab, setActiveTab] = useState('photos');
  const [toastMessage, setToastMessage] = useState(null);

  if (vehicleQuery.isPending) {
    return <VehicleSkeleton />;
  }
  if (vehicleQuery.isError) {
    return <LoadError message={vehicleQuery.error.message} onRetry={vehicleQuery.refetch} />;
  }

  const vehicle = vehicleQuery.data;
  const canEdit = user.role === ROLE.SALES_STAFF;
  const isManager = user.role === ROLE.BRANCH_MANAGER;
  const canChangePrice = isManager && vehicle.status === VEHICLE_STATUS.READY_FOR_SALE;
  const canConfirm =
    isManager && vehicle.isExistingStock && vehicle.status === VEHICLE_STATUS.RECEIVED;

  const tabs = [{ id: 'photos', label: 'Photos', Icon: Camera }];
  if (canEdit) {
    tabs.push({ id: 'details', label: 'Details', Icon: SlidersHorizontal });
  }
  tabs.push({ id: 'documents', label: 'Documents', Icon: FileText });
  if (isManager) {
    tabs.push({ id: 'cost', label: 'Cost', Icon: Wallet });
  }
  tabs.push({ id: 'history', label: 'History', Icon: History });

  return (
    <div>
      <title>{`${vehicle.year} ${vehicle.make} ${vehicle.model} | AK Motors`}</title>
      <Link
        to="/staff/vehicles"
        className="inline-flex min-h-target items-center gap-1.5 text-[13.5px] font-semibold text-petrol hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        <span>Back to cars</span>
      </Link>

      <div className="mt-1 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-[26px] font-extrabold tracking-tight text-petrol sm:text-title">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-3">
            <PlateBadge registrationNumber={vehicle.registrationNo} />
            <VehicleStatusBadge status={vehicle.status} />
            {vehicle.isExistingStock && <Badge>Existing stock</Badge>}
            {vehicle.sellingPrice && <PriceTag price={vehicle.sellingPrice} />}
          </div>
        </div>
        {canChangePrice && <ChangePrice vehicle={vehicle} onSaved={setToastMessage} />}
        {canConfirm && <ConfirmExistingStock vehicle={vehicle} onSaved={setToastMessage} />}
      </div>

      <nav
        aria-label="Vehicle sections"
        className={`mt-6 ${TAB_LIST}`}
      >
        {tabs.map((tab) => {
          const isCurrent = activeTab === tab.id;
          const TabIcon = tab.Icon;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => setActiveTab(tab.id)}
              className={tabClass(isCurrent)}
            >
              <TabIcon aria-hidden="true" className="size-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-5">
        {activeTab === 'photos' && <ListingPhotos vehicle={vehicle} canEdit={canEdit} />}
        {activeTab === 'details' && canEdit && (
          <section className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
            <h2 className="flex items-center gap-2 border-b border-line/70 pb-3 font-heading text-[16px] font-bold text-petrol">
              <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0 text-petrol" />
              <span>Car details</span>
            </h2>
            <VehicleEditForm vehicle={vehicle} onSaved={setToastMessage} />
          </section>
        )}
        {activeTab === 'documents' && <DocumentsSection vehicleId={vehicle.id} canEdit={canEdit} />}
        {activeTab === 'cost' && isManager && <CostSection vehicleId={vehicle.id} />}
        {activeTab === 'history' && <VehicleHistory vehicleId={vehicle.id} />}
      </div>

      {canEdit && <DeleteListing vehicle={vehicle} />}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
