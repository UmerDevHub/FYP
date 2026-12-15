import { ROLE } from '@v360/shared/constants';
import { PlusIcon } from '@phosphor-icons/react';
import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Toast } from '../../components/feedback.jsx';
import DataTable, {
  MainCell,
  TableEmpty,
  TableError,
  TableSkeleton,
} from '../../components/staff/DataTable.jsx';
import { RowMenu } from '../../components/staff/Menu.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import SearchField from '../../components/staff/SearchField.jsx';
import TableFooter from '../../components/staff/TableFooter.jsx';
import Toolbar, { FilterSelect } from '../../components/staff/Toolbar.jsx';
import ViewTabs from '../../components/staff/ViewTabs.jsx';
import { useListParams } from '../../components/staff/useListParams.js';
import { Button } from '../../components/ui.jsx';
import ActiveDialog, { ActiveBadge } from './ActiveDialog.jsx';
import { useAllBranches, useUserCount, useUsers } from './adminHooks.js';
import { ROLE_LABELS } from './roleOptions.js';
import UserDialog from './UserDialog.jsx';

const DEFAULT_LIMIT = '20';
const FILTERS = ['search', 'branchId', 'active'];
const WARNING = 'They are logged out at once and cannot log in again. Nothing is deleted.';
const OWN_WARNING =
  'This is your own account. You are logged out at once, and only another admin can let you in again.';

// No branch means two things: an admin works for all of them, a customer belongs to none.
function BranchOf({ user }) {
  if (user.branchName) return user.branchName;

  let text = 'No branch';
  if (user.role === ROLE.ADMIN) {
    text = 'All branches';
  }
  return <span className="text-muted">{text}</span>;
}

function useRoleViews() {
  return [
    { id: '', label: 'All', count: useUserCount('') },
    { id: ROLE.BRANCH_MANAGER, label: 'Branch managers', count: useUserCount(ROLE.BRANCH_MANAGER) },
    { id: ROLE.SALES_STAFF, label: 'Sales staff', count: useUserCount(ROLE.SALES_STAFF) },
    { id: ROLE.CUSTOMER, label: 'Customers', count: useUserCount(ROLE.CUSTOMER) },
    { id: ROLE.ADMIN, label: 'Admins', count: useUserCount(ROLE.ADMIN) },
  ];
}

function makeColumns(onEdit, onSetActive) {
  return [
    {
      key: 'name',
      label: 'Name',
      isMain: true,
      canSort: true,
      render: (user) => (
        <MainCell detail={user.email}>
          <span className="font-medium">{user.name}</span>
        </MainCell>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      canSort: true,
      render: (user) => ROLE_LABELS[user.role],
    },
    { key: 'branch', label: 'Branch', canSort: true, render: (user) => <BranchOf user={user} /> },
    {
      key: 'status',
      label: 'Status',
      canSort: true,
      render: (user) => <ActiveBadge isActive={user.isActive} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      isActions: true,
      render: (user) => {
        let switchLabel = 'Reactivate';
        if (user.isActive) {
          switchLabel = 'Deactivate';
        }

        return (
          <span className="inline-flex items-center gap-1">
            <button
              type="button"
              aria-label={`Edit ${user.name}`}
              onClick={() => onEdit(user)}
              className="ws-button"
            >
              Edit
            </button>
            <RowMenu
              label={`More for ${user.name}`}
              items={[
                {
                  label: switchLabel,
                  isDanger: user.isActive,
                  onSelect: () => onSetActive(user),
                },
              ]}
            />
          </span>
        );
      },
    },
  ];
}

export default function UsersPage() {
  const { user: me } = useAuth();
  const [searchParams] = useSearchParams();
  const { get, change, sort, sortBy, setPage, setSize } = useListParams({
    key: '',
    isDown: false,
  });
  const search = useCallback((text) => change({ search: text }), [change]);
  // The user in the dialog. A new one has only a role; null means the dialog is closed.
  const [edited, setEdited] = useState(null);
  const [switched, setSwitched] = useState(null);
  const [message, setMessage] = useState(null);
  const branches = useAllBranches();
  const views = useRoleViews();

  const filters = new URLSearchParams(searchParams);
  if (!filters.has('limit')) filters.set('limit', DEFAULT_LIMIT);
  const users = useUsers(filters.toString());

  let isFiltered = false;
  for (const name of FILTERS) {
    if (get(name)) {
      isFiltered = true;
    }
  }

  function clear() {
    const emptyFilters = {};
    for (const name of FILTERS) {
      emptyFilters[name] = '';
    }
    change(emptyFilters);
  }

  const branchOptions = [{ value: '', label: 'Any branch' }];
  if (branches.data) {
    for (const branch of branches.data) {
      branchOptions.push({ value: String(branch.id), label: `${branch.name}, ${branch.city}` });
    }
  }

  let rows = [];
  let userWord = 'users';
  if (users.data) {
    rows = users.data.data;
    if (users.data.meta.total === 1) {
      userWord = 'user';
    }
  }

  let onClear;
  let clearButton = null;
  if (isFiltered) {
    onClear = clear;
    clearButton = (
      <button type="button" onClick={clear} className="ws-button">
        Clear filters
      </button>
    );
  }

  let switchWarning = WARNING;
  if (switched && switched.id === me.id) {
    switchWarning = OWN_WARNING;
  }

  function finish(text) {
    setEdited(null);
    setSwitched(null);
    setMessage(text);
  }

  return (
    <div>
      <title>Users | AK Motors</title>
      <PageHeader
        title="Users"
        text="Everyone with an account: what they can open and which branch they work for."
        actions={
          <Button variant="accent" onClick={() => setEdited({ role: ROLE.SALES_STAFF })}>
            <PlusIcon weight="bold" aria-hidden="true" className="size-4" />
            Add user
          </Button>
        }
      />
      <div className="ws-card">
        <ViewTabs
          label="Roles"
          views={views}
          current={get('role')}
          onChoose={(role) => change({ role })}
        />
        <Toolbar onClear={onClear}>
          <SearchField
            label="Search users"
            placeholder="Name or email"
            value={get('search')}
            onSearch={search}
          />
          <FilterSelect
            label="Branch"
            value={get('branchId')}
            onChange={(branchId) => change({ branchId })}
            options={branchOptions}
          />
          <FilterSelect
            label="Status"
            value={get('active')}
            onChange={(active) => change({ active })}
            options={[
              { value: '', label: 'Any status' },
              { value: 'yes', label: 'Active' },
              { value: 'no', label: 'Inactive' },
            ]}
          />
        </Toolbar>
        {users.isPending && <TableSkeleton label="Loading the users." />}
        {users.isError && <TableError message={users.error.message} onRetry={users.refetch} />}
        {users.isSuccess && rows.length === 0 && (
          <TableEmpty message="No users match these filters." action={clearButton} />
        )}
        {rows.length > 0 && (
          <>
            <DataTable
              caption="Users"
              columns={makeColumns(setEdited, setSwitched)}
              rows={rows}
              sort={sort}
              onSort={sortBy}
            />
            <TableFooter meta={users.data.meta} noun={userWord} onPage={setPage} onSize={setSize} />
          </>
        )}
      </div>
      {edited && <UserDialog user={edited} onClose={() => setEdited(null)} onSaved={finish} />}
      {switched && (
        <ActiveDialog
          listName="users"
          path="/users"
          row={switched}
          warning={switchWarning}
          reactivateNote="They can log in again with the password they had."
          onClose={() => setSwitched(null)}
          onDone={finish}
        />
      )}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
