import { AGEING_GROUP } from '@v360/shared/ageing';
import { ROLE, VEHICLE_STATUS } from '@v360/shared/constants';
import { PlusIcon } from '@phosphor-icons/react';
import { useCallback, useState } from 'react';
import { Toast } from '../../components/feedback.jsx';
import DataTable, {
  TableEmpty,
  TableError,
  TableSkeleton,
} from '../../components/staff/DataTable.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import SearchField from '../../components/staff/SearchField.jsx';
import Toolbar, { FilterSelect } from '../../components/staff/Toolbar.jsx';
import { matches, sortRows } from '../../components/staff/listTools.js';
import { useListParams } from '../../components/staff/useListParams.js';
import { Button } from '../../components/ui.jsx';
import { countVehicles, IN_STOCK_VIEW } from '../vehicles/stock.js';
import { useStock } from '../vehicles/vehicleHooks.js';
import ActiveDialog from './ActiveDialog.jsx';
import { useAllBranches, useUsers } from './adminHooks.js';
import { BranchDialog, makeColumns, SORT_BY } from './BranchesParts.jsx';

export default function BranchesPage() {
  const branches = useAllBranches();
  const stock = useStock('');
  const managers = useUsers(`role=${ROLE.BRANCH_MANAGER}&active=yes&limit=50`);
  const { get, change, sort, sortBy } = useListParams({ key: 'name', isDown: false });
  const search = useCallback((q) => change({ q }), [change]);
  // A new branch is an empty object; null means the dialog is closed.
  const [edited, setEdited] = useState(null);
  const [switched, setSwitched] = useState(null);
  const [message, setMessage] = useState(null);

  function finish(text) {
    setEdited(null);
    setSwitched(null);
    setMessage(text);
  }

  // A number stays unknown until the stock has arrived.
  function count(branch, filter) {
    if (!stock.data) return undefined;

    const branchVehicles = [];
    for (const vehicle of stock.data) {
      if (vehicle.branchId === branch.id) {
        branchVehicles.push(vehicle);
      }
    }
    return countVehicles(branchVehicles, filter);
  }

  let branchRows = [];
  if (branches.data) {
    branchRows = branches.data;
  }
  let managerRows = [];
  if (managers.data) {
    managerRows = managers.data.data;
  }

  // Every branch with its managers and its vehicle numbers
  const all = [];
  for (const branch of branchRows) {
    const branchManagers = [];
    for (const user of managerRows) {
      if (user.branchId === branch.id) {
        branchManagers.push(user);
      }
    }

    all.push({
      ...branch,
      managers: branchManagers,
      inStock: count(branch, { status: IN_STOCK_VIEW }),
      ready: count(branch, { status: VEHICLE_STATUS.READY_FOR_SALE }),
      old: count(branch, { age: AGEING_GROUP.VERY_OLD }),
    });
  }

  const text = get('q');
  const active = get('active');

  const found = [];
  let activeCount = 0;
  for (const branch of all) {
    if (branch.isActive) {
      activeCount += 1;
    }

    let isTextMatch = true;
    if (text) {
      isTextMatch = matches(`${branch.name} ${branch.city}`, text);
    }
    let isActiveMatch = true;
    if (active) {
      isActiveMatch = branch.isActive === (active === 'yes');
    }
    if (isTextMatch && isActiveMatch) {
      found.push(branch);
    }
  }

  function clear() {
    change({ q: '', active: '' });
  }

  let headerText = 'Customers see only the active branches.';
  if (branches.data) {
    headerText = `${all.length} branches, ${activeCount} active. Customers see only the active ones.`;
  }

  let onClear;
  if (text || active) {
    onClear = clear;
  }

  return (
    <div>
      <title>Branches | AK Motors</title>
      <PageHeader
        title="Branches"
        text={headerText}
        actions={
          <Button variant="accent" onClick={() => setEdited({})}>
            <PlusIcon weight="bold" aria-hidden="true" className="size-4" />
            Add branch
          </Button>
        }
      />
      <div className="ws-card">
        <Toolbar onClear={onClear}>
          <SearchField
            label="Search branches"
            placeholder="Name or city"
            value={text}
            onSearch={search}
          />
          <FilterSelect
            label="Status"
            value={active}
            onChange={(value) => change({ active: value })}
            options={[
              { value: '', label: 'Any status' },
              { value: 'yes', label: 'Active' },
              { value: 'no', label: 'Inactive' },
            ]}
          />
        </Toolbar>
        {branches.isPending && <TableSkeleton label="Loading the branches." />}
        {branches.isError && (
          <TableError message={branches.error.message} onRetry={branches.refetch} />
        )}
        {branches.isSuccess && found.length === 0 && (
          <TableEmpty
            message="No branches match these filters."
            action={
              <button type="button" onClick={clear} className="ws-button">
                Clear filters
              </button>
            }
          />
        )}
        {found.length > 0 && (
          <DataTable
            caption="Branches"
            columns={makeColumns(setEdited, setSwitched)}
            rows={sortRows(found, sort, SORT_BY)}
            sort={sort}
            onSort={sortBy}
          />
        )}
      </div>
      {stock.isError && (
        <p role="alert" className="mt-3 text-(length:--ws-note) text-fail">
          The vehicle numbers could not be loaded: {stock.error.message}
        </p>
      )}
      {edited && <BranchDialog branch={edited} onClose={() => setEdited(null)} onSaved={finish} />}
      {switched && (
        <ActiveDialog
          listName="branches"
          path="/branches"
          row={switched}
          warning="Customers cannot choose this branch any more. A branch that still has vehicles stays active."
          reactivateNote="Customers can choose this branch again."
          onClose={() => setSwitched(null)}
          onDone={finish}
        />
      )}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
