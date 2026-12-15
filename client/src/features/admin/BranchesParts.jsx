import { AGEING_GROUP, ageingLabel } from '@v360/shared/ageing';
import { VEHICLE_STATUS } from '@v360/shared/constants';
import { branchSchema } from '@v360/shared/schemas';
import { Dialog } from '../../components/feedback.jsx';
import { MainCell } from '../../components/staff/DataTable.jsx';
import { RowMenu } from '../../components/staff/Menu.jsx';
import StockCount from '../vehicles/StockCount.jsx';
import { IN_STOCK_VIEW } from '../vehicles/stock.js';
import { ActiveBadge } from './ActiveDialog.jsx';
import RowForm from './RowForm.jsx';
import { textOf } from '../../lib/format.js';

// The first data of the system has stand-in contact details. They are never shown as real ones.
function isStandIn(value) {
  if (/^placeholder/i.test(value)) return true;
  if (/^0300000000\d$/.test(value)) return true;
  return false;
}

const STAND_IN_HINT = 'This is a stand-in from the setup. Enter the real one.';

const notSet = <span className="text-muted">Not set</span>;

// What each column is sorted by
export const SORT_BY = {
  name: (branch) => branch.name,
  manager: (branch) => {
    if (branch.managers.length === 0) return null;
    return branch.managers[0].name;
  },
  inStock: (branch) => branch.inStock,
  ready: (branch) => branch.ready,
  old: (branch) => branch.old,
  status: (branch) => {
    if (branch.isActive) return 0;
    return 1;
  },
};

// A column with a number of vehicles that opens the list it was counted from
function makeCountColumn(key, label, filter) {
  return {
    key,
    label,
    isNumber: true,
    canSort: true,
    render: (branch) => (
      <StockCount
        count={branch[key]}
        label={`${label} at ${branch.name}`}
        filter={filter}
        branchId={branch.id}
      />
    ),
  };
}

function renderContact(branch) {
  let address = null;
  if (branch.address && !isStandIn(branch.address)) {
    address = branch.address;
  }
  let phone = null;
  if (branch.phone && !isStandIn(branch.phone)) {
    phone = branch.phone;
  }

  if (!address && !phone) return notSet;

  let phoneText = 'No phone';
  if (phone) {
    phoneText = phone;
  }
  let addressText = 'No address';
  if (address) {
    addressText = address;
  }
  return <MainCell detail={phoneText}>{addressText}</MainCell>;
}

function renderManagers(branch) {
  if (branch.managers.length === 0) return notSet;

  const names = [];
  for (const manager of branch.managers) {
    names.push(manager.name);
  }
  return names.join(', ');
}

function renderActions(branch, onEdit, onSetActive) {
  let switchLabel = 'Reactivate';
  if (branch.isActive) {
    switchLabel = 'Deactivate';
  }

  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        aria-label={`Edit ${branch.name}`}
        onClick={() => onEdit(branch)}
        className="ws-button"
      >
        Edit
      </button>
      <RowMenu
        label={`More for ${branch.name}`}
        items={[
          { label: 'View vehicles', to: `/staff/stock?branchId=${branch.id}` },
          { label: 'View staff', to: `/staff/users?branchId=${branch.id}` },
          {
            label: switchLabel,
            isDanger: branch.isActive,
            onSelect: () => onSetActive(branch),
          },
        ]}
      />
    </span>
  );
}

export function makeColumns(onEdit, onSetActive) {
  return [
    {
      key: 'name',
      label: 'Branch',
      isMain: true,
      canSort: true,
      render: (branch) => (
        <MainCell detail={branch.city}>
          <span className="font-medium">{branch.name}</span>
        </MainCell>
      ),
    },
    { key: 'contact', label: 'Contact', render: renderContact },
    { key: 'manager', label: 'Manager', canSort: true, render: renderManagers },
    makeCountColumn('inStock', 'In stock', { status: IN_STOCK_VIEW }),
    makeCountColumn('ready', 'Ready for sale', { status: VEHICLE_STATUS.READY_FOR_SALE }),
    makeCountColumn('old', ageingLabel(AGEING_GROUP.VERY_OLD), { age: AGEING_GROUP.VERY_OLD }),
    {
      key: 'status',
      label: 'Status',
      canSort: true,
      render: (branch) => <ActiveBadge isActive={branch.isActive} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      isActions: true,
      render: (branch) => renderActions(branch, onEdit, onSetActive),
    },
  ];
}

// A stand-in value gets a hint to replace it
function getHint(branch, name) {
  if (isStandIn(textOf(branch[name]))) {
    return STAND_IN_HINT;
  }
  return undefined;
}

// A new branch has no id
export function BranchDialog({ branch, onClose, onSaved }) {
  let dialogTitle = 'Add a branch';
  let saveLabel = 'Add branch';
  let savedMessage = 'Branch added.';
  if (branch.id) {
    dialogTitle = `Edit ${branch.name}`;
    saveLabel = 'Save changes';
    savedMessage = 'Branch saved.';
  }

  return (
    <Dialog isOpen onClose={onClose} title={dialogTitle}>
      <RowForm
        schema={branchSchema}
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'city', label: 'City' },
          { name: 'address', label: 'Address', hint: getHint(branch, 'address') },
          {
            name: 'phone',
            label: 'Mobile number',
            type: 'tel',
            placeholder: '0300-1234567',
            hint: getHint(branch, 'phone'),
          },
        ]}
        startValues={{
          name: textOf(branch.name),
          city: textOf(branch.city),
          address: textOf(branch.address),
          phone: textOf(branch.phone),
        }}
        listName="branches"
        path="/branches"
        rowId={branch.id}
        saveLabel={saveLabel}
        onSaved={() => onSaved(savedMessage)}
        onCancel={onClose}
      />
    </Dialog>
  );
}
