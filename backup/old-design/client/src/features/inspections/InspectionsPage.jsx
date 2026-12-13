import { INSPECTION_STATUS, ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { AlertCircle, ChevronRight, ClipboardList } from 'lucide-react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { useAuth } from '../../app/AuthProvider.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { InspectionStatusBadge } from '../../components/statusBadges.jsx';
import { Button } from '../../components/ui.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { formatDate } from '../../lib/format.js';
import OwnCarsWaiting from './OwnCarsWaiting.jsx';
import { useBranchVehicles, useInspections, useStartInspection } from './inspectionHooks.js';
import { TAB_LIST, tabClass } from '../../components/tabs.js';

const TABS = [
  { status: INSPECTION_STATUS.DRAFT, label: 'Draft' },
  { status: INSPECTION_STATUS.SUBMITTED, label: 'Submitted' },
  { status: INSPECTION_STATUS.RETURNED, label: 'Returned' },
  { status: '', label: 'All' },
];

const SKELETON_ROWS = [1, 2, 3, 4, 5];

function LoadingLine({ text }) {
  return <LoadingText>{text}</LoadingText>;
}

function InspectionsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading the inspections"
      className="mt-5 overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-2xs"
    >
      <span className="sr-only">Loading the inspections.</span>
      <div className="flex flex-col gap-3">
        {SKELETON_ROWS.map((item) => (
          <div key={item} className="flex items-center gap-4 py-2">
            <div className="size-8 shrink-0 animate-pulse rounded-full bg-paper" />
            <div className="h-4 flex-1 animate-pulse rounded-lg bg-paper" />
          </div>
        ))}
      </div>
    </div>
  );
}

// FR-IN-01: the received cars of the branch. Sales staff start an inspection from here.
function CarsWaiting() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const receivedCars = useBranchVehicles(VEHICLE_STATUS.RECEIVED);
  const startInspection = useStartInspection();

  function start(vehicleId) {
    startInspection.mutate(
      { vehicleId },
      {
        onSuccess: (answer) => navigate(`/staff/inspections/${answer.data.id}`),
      },
    );
  }

  if (receivedCars.isPending) return <LoadingLine text="Loading the cars." />;
  if (receivedCars.isError) return null;
  // Existing stock skips the inspection: the manager confirms it (FR-SS-01).
  const carsToInspect = receivedCars.data.filter((car) => !car.isExistingStock);
  if (carsToInspect.length === 0) return null;

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-amber/60 bg-amber-tint/45 shadow-2xs">
      <div className="flex items-center gap-2 border-b border-amber/40 px-4 py-3 sm:px-5">
        <ClipboardList aria-hidden="true" className="size-5 shrink-0 text-petrol" />
        <h2 className="font-heading text-[16px] font-bold text-petrol">
          Cars waiting for an inspection ({carsToInspect.length})
        </h2>
      </div>
      {startInspection.isError && (
        <div
          role="alert"
          className="mx-4 mt-3 flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail sm:mx-5"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{startInspection.error.message}</span>
        </div>
      )}
      <ul className="divide-y divide-plate/35">
        {carsToInspect.map((car) => (
          <li
            key={car.id}
            className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <PlateBadge registrationNumber={car.registrationNo} />
              <span className="font-heading text-[15px] font-bold text-petrol">
                {car.year} {car.make} {car.model}
              </span>
              <span className="text-[13.5px] text-muted">
                received {formatDate(car.receivedAt)}
              </span>
            </div>
            {user.role === ROLE.SALES_STAFF && (
              <Button
                variant="accent"
                isBusy={startInspection.isPending}
                onClick={() => start(car.id)}
                className="min-h-[36px] w-full px-3.5 text-[13px] sm:w-auto"
              >
                {startInspection.isPending ? 'Starting…' : 'Start inspection'}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

// The inspection queue of the branch, with a status filter kept in the address.
export default function InspectionsPage() {
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status') ?? INSPECTION_STATUS.DRAFT;
  const inspections = useInspections(status);

  return (
    <div>
      <title>Inspections | AK Motors</title>
      <div>
        <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
          Inspections
        </h1>
        <p className="mt-1 text-[14px] text-muted">Manage the inspection queue for your branch.</p>
      </div>
      <CarsWaiting />
      <OwnCarsWaiting />
      <nav aria-label="Filter by status" className={`mt-6 ${TAB_LIST}`}>
        {TABS.map((tab) => (
          <NavLink
            key={tab.label}
            to={`/staff/inspections?status=${tab.status}`}
            aria-current={tab.status === status ? 'page' : undefined}
            className={tabClass(tab.status === status)}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
      {inspections.isPending && <InspectionsSkeleton />}
      {inspections.isError && (
        <LoadError message="We could not load the inspections." onRetry={inspections.refetch} />
      )}
      {inspections.isSuccess && inspections.data.length === 0 && (
        <EmptyState icon={ClipboardList} message="No inspections here." />
      )}
      {inspections.isSuccess && inspections.data.length > 0 && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
          <ul className="divide-y divide-line">
            {inspections.data.map((inspection) => (
              <li key={inspection.id}>
                <Link
                  to={`/staff/inspections/${inspection.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-paper/60 sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <PlateBadge registrationNumber={inspection.registrationNo} />
                      <span className="font-heading text-[15px] font-bold text-petrol">
                        {inspection.year} {inspection.make} {inspection.model}
                      </span>
                      <InspectionStatusBadge status={inspection.status} />
                    </div>
                    <span className="text-[13px] text-muted">
                      By {inspection.inspectorName}, started {formatDate(inspection.createdAt)}
                    </span>
                  </div>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
