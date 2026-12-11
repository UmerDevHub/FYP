import { ROLE } from '@v360/shared/constants';
import { Pencil, Plus, Search, Users } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import Table from '../../components/Table.jsx';
import { EmptyState, Toast } from '../../components/feedback.jsx';
import { Button, Field, Select } from '../../components/ui.jsx';
import Pager from '../public/Pager.jsx';
import ActiveBadge from './ActiveBadge.jsx';
import ActiveButton from './ActiveButton.jsx';
import { useUsers } from './adminHooks.js';
import UserDialog from './UserDialog.jsx';
import { ROLE_LABELS, ROLE_OPTIONS } from './roleOptions.js';

const ROLE_BADGE_STYLES = {
  [ROLE.CUSTOMER]: 'border-line bg-paper text-ink',
  [ROLE.SALES_STAFF]: 'border-info/25 bg-sky-50 text-info',
  [ROLE.BRANCH_MANAGER]: 'border-plate/25 bg-plate-tint text-[var(--tone-orange)]',
  [ROLE.ADMIN]: 'border-petrol/15 bg-petrol-tint text-petrol',
};

const SKELETON_ROWS = [1, 2, 3, 4, 5];

function RoleBadge({ role }) {
  const style = ROLE_BADGE_STYLES[role] ?? ROLE_BADGE_STYLES[ROLE.CUSTOMER];
  return (
    <span
      className={`ui-badge inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${style}`}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}

function UsersSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading the users"
      className="mt-6 rounded-2xl border border-line bg-white p-4 shadow-2xs"
    >
      <span className="sr-only">Loading the users.</span>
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

function UserTable({ users, onEdit }) {
  return (
    <Table
      head={
        <>
          <th>Name</th>
          <th>E-mail</th>
          <th>Role</th>
          <th>Branch</th>
          <th>Status</th>
          <th>Actions</th>
        </>
      }
    >
      {users.map((user) => (
        <tr key={user.id}>
          <td className="pr-28 font-heading text-[16px] font-bold text-petrol md:pr-4 md:font-body md:text-[14px] md:font-semibold md:text-ink">
            {user.name}
          </td>
          <td className="break-all text-[13.5px] text-muted md:text-[14px] md:text-ink">
            {user.email}
          </td>
          <td className="mt-2 md:mt-0">
            <RoleBadge role={user.role} />
          </td>
          <td className="mt-1 text-[13px] text-muted md:mt-0 md:text-[14px] md:text-ink">
            {user.branchName ?? 'None'}
          </td>
          <td className="absolute top-4 right-4 md:static">
            <ActiveBadge isActive={user.isActive} />
          </td>
          <td className="mt-3 border-t border-line/70 pt-3 md:mt-0 md:border-t-0 md:pt-3.5">
            <div className="ws-row-actions grid grid-cols-2 gap-2 md:flex md:flex-wrap md:gap-1">
              <Button
                variant="secondary"
                onClick={() => onEdit(user)}
                className="min-h-[36px] w-full px-3 text-[13px] font-semibold md:w-auto"
              >
                <Pencil aria-hidden="true" className="size-3.5 shrink-0" />
                <span>Edit</span>
              </Button>
              <ActiveButton
                listName="users"
                path="/users"
                row={user}
                name={user.name}
                warning="This person is logged out and cannot log in any more. Nothing is deleted."
                reactivateNote="This user can log in again."
              />
            </div>
          </td>
        </tr>
      ))}
    </Table>
  );
}

// FR-AD-01, FR-AD-02 and UC-33: the admin manages the accounts of every role.
export default function UsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  // The user in the dialog: an empty object is a new user, null means the dialog is closed.
  const [editedUser, setEditedUser] = useState(null);
  const [message, setMessage] = useState(null);
  const users = useUsers(searchParams.toString());

  // A new filter starts again at page 1.
  function setFilter(name, value) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('page');
    if (value) {
      nextParams.set(name, value);
    } else {
      nextParams.delete(name);
    }
    setSearchParams(nextParams);
  }

  function goToPage(page) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', page);
    setSearchParams(nextParams);
  }

  function handleSearch(event) {
    event.preventDefault();
    setFilter('search', search.trim());
  }

  function handleSaved(text) {
    setEditedUser(null);
    setMessage(text);
  }

  return (
    <div>
      <title>Users | AK Motors</title>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
          Users
        </h1>
        <Button variant="accent" onClick={() => setEditedUser({ role: ROLE.SALES_STAFF })}>
          <Plus aria-hidden="true" className="size-4 shrink-0" />
          <span>Add user</span>
        </Button>
      </div>
      <form
        onSubmit={handleSearch}
        className="mt-5 flex flex-wrap items-center gap-2.5"
      >
        <Field
          label="Name or e-mail"
          hideLabel
          wrapperClassName="w-full sm:w-72"
          icon={Search}
          placeholder="Name or e-mail…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select
          label="Role"
          hideLabel
          wrapperClassName="w-full sm:w-48"
          options={[{ value: '', label: 'Every role' }, ...ROLE_OPTIONS]}
          value={searchParams.get('role') ?? ''}
          onChange={(event) => setFilter('role', event.target.value)}
        />
        <Button type="submit" variant="secondary" className="w-full sm:w-auto">
          Search
        </Button>
      </form>
      {users.isPending && <UsersSkeleton />}
      {users.isError && <LoadError message={users.error.message} onRetry={users.refetch} />}
      {users.isSuccess && users.data.data.length === 0 && (
        <EmptyState icon={Users} message="No users match this search." />
      )}
      {users.isSuccess && users.data.data.length > 0 && (
        <>
          <UserTable users={users.data.data} onEdit={setEditedUser} />
          <Pager meta={users.data.meta} onPage={goToPage} />
        </>
      )}
      {editedUser && (
        <UserDialog
          key={editedUser.id}
          user={editedUser}
          onClose={() => setEditedUser(null)}
          onSaved={handleSaved}
        />
      )}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
