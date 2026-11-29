import { branchSchema } from '@v360/shared/schemas';
import { useState } from 'react';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import Table from '../../components/Table.jsx';
import { Dialog, Toast } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import ActiveBadge from './ActiveBadge.jsx';
import ActiveButton from './ActiveButton.jsx';
import { useAllBranches } from './adminHooks.js';
import RowForm from './RowForm.jsx';

const FIELDS = [
  { name: 'name', label: 'Name' },
  { name: 'city', label: 'City' },
  { name: 'address', label: 'Address' },
  { name: 'phone', label: 'Phone' },
];

function BranchTable({ branches, onEdit }) {
  return (
    <Table
      head={
        <>
          <th>Branch</th>
          <th>City</th>
          <th>Address</th>
          <th>Phone</th>
          <th>Status</th>
          <th>Actions</th>
        </>
      }
    >
      {branches.map((branch) => (
        <tr key={branch.id}>
          <td className="font-semibold">{branch.name}</td>
          <td>{branch.city}</td>
          <td>{branch.address}</td>
          <td>{branch.phone ?? 'Not set'}</td>
          <td>
            <ActiveBadge isActive={branch.isActive} />
          </td>
          <td>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => onEdit(branch)}>
                Edit
              </Button>
              <ActiveButton
                listName="branches"
                path="/branches"
                row={branch}
                name={branch.name}
                warning="Customers cannot choose this branch any more. A branch with active cars stays active."
              />
            </div>
          </td>
        </tr>
      ))}
    </Table>
  );
}

// FR-AD-03 and UC-34: the admin keeps the branches.
export default function BranchesPage() {
  const branches = useAllBranches();
  // An empty object is a new branch, null means the dialog is closed.
  const [editedBranch, setEditedBranch] = useState(null);
  const [message, setMessage] = useState(null);

  let title = 'Add a branch';
  if (editedBranch?.id) {
    title = `Edit ${editedBranch.name}`;
  }

  function handleSaved() {
    setEditedBranch(null);
    setMessage('Branch saved.');
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Branches</h1>
        <Button onClick={() => setEditedBranch({})}>Add branch</Button>
      </div>
      {branches.isPending && <LoadingText>Loading the branches.</LoadingText>}
      {branches.isError && (
        <LoadError message={branches.error.message} onRetry={branches.refetch} />
      )}
      {branches.isSuccess && <BranchTable branches={branches.data} onEdit={setEditedBranch} />}
      {editedBranch && (
        <Dialog isOpen onClose={() => setEditedBranch(null)} title={title}>
          <RowForm
            schema={branchSchema}
            fields={FIELDS}
            startValues={{
              name: editedBranch.name ?? '',
              city: editedBranch.city ?? '',
              address: editedBranch.address ?? '',
              phone: editedBranch.phone ?? '',
            }}
            listName="branches"
            path="/branches"
            rowId={editedBranch.id}
            saveLabel="Save branch"
            onSaved={handleSaved}
            onCancel={() => setEditedBranch(null)}
          />
        </Dialog>
      )}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
