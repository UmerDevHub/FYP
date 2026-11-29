import { ROLE } from '@v360/shared/constants';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import Table from '../../components/Table.jsx';
import { EmptyState, Toast } from '../../components/feedback.jsx';
import { Button, Field, Select } from '../../components/ui.jsx';
import Pager from '../public/Pager.jsx';
import ActiveBadge from './ActiveBadge.jsx';
import ActiveButton from './ActiveButton.jsx';
import { useUsers } from './adminHooks.js';
import UserDialog from './UserDialog.jsx';
import { ROLE_LABELS, ROLE_OPTIONS } from './roleOptions.js';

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
          <td className="font-semibold">{user.name}</td>
          <td>{user.email}</td>
          <td>{ROLE_LABELS[user.role]}</td>
          <td>{user.branchName ?? 'None'}</td>
          <td>
            <ActiveBadge isActive={user.isActive} />
          </td>
          <td>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => onEdit(user)}>
                Edit
              </Button>
              <ActiveButton
                listName="users"
                path="/users"
                row={user}
                name={user.name}
                warning="This person is logged out and cannot log in any more. Nothing is deleted."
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Users</h1>
        <Button onClick={() => setEditedUser({ role: ROLE.SALES_STAFF })}>Add user</Button>
      </div>
      <form
        onSubmit={handleSearch}
        className="mt-4 grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"
      >
        <Field
          label="Name or e-mail"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select
          label="Role"
          options={[{ value: '', label: 'Every role' }, ...ROLE_OPTIONS]}
          value={searchParams.get('role') ?? ''}
          onChange={(event) => setFilter('role', event.target.value)}
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>
      {users.isPending && <LoadingText>Loading the users.</LoadingText>}
      {users.isError && <LoadError message={users.error.message} onRetry={users.refetch} />}
      {users.isSuccess && users.data.data.length === 0 && (
        <EmptyState message="No users match this search." />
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
