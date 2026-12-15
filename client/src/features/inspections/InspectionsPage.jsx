import { INSPECTION_STATUS, ROLE } from '@v360/shared/constants';
import { Link } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { MainCell } from '../../components/staff/DataTable.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import StatusList, { ALL_VIEW } from '../../components/staff/StatusList.jsx';
import { InspectionStatusBadge } from '../../components/statusBadges.jsx';
import { shortDate } from '../../lib/shortFormat.js';
import { vehicleName } from '../vehicles/stock.js';
import { useInspections } from './inspectionHooks.js';
import WaitingCars from './WaitingCars.jsx';

const { DRAFT, RETURNED, SUBMITTED, APPROVED, REJECTED } = INSPECTION_STATUS;

const VIEWS = [
  { id: 'to_finish', label: 'To finish', statuses: [DRAFT, RETURNED] },
  { id: SUBMITTED, label: 'Submitted', statuses: [SUBMITTED] },
  { id: APPROVED, label: 'Approved', statuses: [APPROVED] },
  { id: REJECTED, label: 'Rejected', statuses: [REJECTED] },
  ALL_VIEW,
];

const SEARCH = {
  label: 'Search inspections',
  placeholder: 'Registration, car or inspector',
  read: (item) => `${vehicleName(item)} ${item.registrationNo} ${item.inspectorName}`,
};

const SORT_BY = {
  car: (item) => `${item.make} ${item.model} ${item.year}`,
  inspector: (item) => item.inspectorName,
  started: (item) => item.createdAt,
  status: (item) => item.status,
};

const COLUMNS = [
  {
    key: 'car',
    label: 'Vehicle',
    isMain: true,
    canSort: true,
    render: (item) => (
      <MainCell detail={item.registrationNo}>
        <Link to={`/staff/inspections/${item.id}`} className="ws-link">
          {vehicleName(item)}
        </Link>
      </MainCell>
    ),
  },
  { key: 'inspector', label: 'Inspector', canSort: true, render: (item) => item.inspectorName },
  {
    key: 'started',
    label: 'Started',
    canSort: true,
    render: (item) => shortDate(item.createdAt),
  },
  {
    key: 'status',
    label: 'Status',
    canSort: true,
    render: (item) => <InspectionStatusBadge status={item.status} />,
  },
];

function actionName(item, isManager) {
  if (isManager) return item.status === SUBMITTED ? 'Review' : 'Open';
  return item.status === DRAFT || item.status === RETURNED ? 'Continue' : 'Open';
}

// Opens on the work of the role: inspectors finish drafts and returned ones, the manager decides submitted ones.
export default function InspectionsPage() {
  const { user } = useAuth();
  const isManager = user.role === ROLE.BRANCH_MANAGER;
  const inspections = useInspections();

  const columns = [
    ...COLUMNS,
    {
      key: 'actions',
      label: 'Actions',
      isActions: true,
      render: (item) => {
        const name = actionName(item, isManager);
        return (
          <Link
            to={`/staff/inspections/${item.id}`}
            aria-label={`${name} the inspection of ${vehicleName(item)}`}
            className="ws-button"
          >
            {name}
          </Link>
        );
      },
    },
  ];

  return (
    <div>
      <title>Inspections | AK Motors</title>
      <PageHeader
        title="Inspections"
        text={
          isManager
            ? 'The inspections of your branch. You decide the submitted ones.'
            : 'The inspections of your branch. Finish one and submit it to your manager.'
        }
      />
      <WaitingCars />
      <StatusList
        query={inspections}
        views={VIEWS}
        defaultView={isManager ? SUBMITTED : 'to_finish'}
        search={SEARCH}
        columns={columns}
        sortBy={SORT_BY}
        defaultSort={{ key: 'started', isDown: true }}
        noun={['inspection', 'inspections']}
        caption="Inspections of your branch"
        emptyMessages={{
          to_finish: 'No inspection is waiting to be finished.',
          [SUBMITTED]: 'No inspection is waiting for a decision.',
        }}
      />
    </div>
  );
}
