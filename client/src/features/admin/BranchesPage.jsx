import { branchSchema } from '@v360/shared/schemas';
import { Building2, MapPin, Pencil, Phone, Plus } from 'lucide-react';
import { useState } from 'react';
import LoadError from '../../components/LoadError.jsx';
import { Dialog, Toast } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import ActiveBadge from './ActiveBadge.jsx';
import ActiveButton from './ActiveButton.jsx';
import { useAllBranches } from './adminHooks.js';
import RowForm from './RowForm.jsx';

const FIELDS = [
  { name: 'name', label: 'Name', icon: MapPin, placeholder: 'Enter branch name' },
  { name: 'city', label: 'City', icon: Building2, placeholder: 'Enter city' },
  { name: 'address', label: 'Address', icon: MapPin, placeholder: 'Enter address' },
  { name: 'phone', label: 'Phone', icon: Phone, type: 'tel', placeholder: 'Enter phone number' },
];

const SKELETON_CARDS = [1, 2, 3, 4];

function BranchesSkeleton() {
  return (
    <div role="status" aria-label="Loading the branches" className="mt-6 grid gap-4 md:grid-cols-2">
      <span className="sr-only">Loading the branches.</span>
      {SKELETON_CARDS.map((item) => (
        <div key={item} className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="size-11 shrink-0 animate-pulse rounded-full bg-paper" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 animate-pulse rounded-lg bg-paper" />
              <div className="h-3.5 w-1/3 animate-pulse rounded-lg bg-paper" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-3.5 w-3/4 animate-pulse rounded-lg bg-paper" />
            <div className="h-3.5 w-1/2 animate-pulse rounded-lg bg-paper" />
          </div>
        </div>
      ))}
    </div>
  );
}

function BranchCard({ branch, onEdit }) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <span
              aria-hidden="true"
              className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full ${
                branch.isActive ? 'bg-petrol text-paper' : 'bg-muted/70 text-white'
              }`}
            >
              <MapPin className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-heading text-[18px] leading-snug font-bold text-petrol">
                {branch.name}
              </h2>
              <p className="truncate text-[13.5px] font-medium text-muted">{branch.city}</p>
            </div>
          </div>
          <div className="shrink-0">
            <ActiveBadge isActive={branch.isActive} />
          </div>
        </div>

        <dl className="mt-4 flex flex-col gap-2 text-[13.5px] text-ink">
          <div className="flex items-start gap-2.5">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
            <div className="min-w-0">
              <dt className="sr-only">Address</dt>
              <dd className="break-words">{branch.address}</dd>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone aria-hidden="true" className="size-4 shrink-0 text-muted" />
            <div>
              <dt className="sr-only">Phone</dt>
              <dd className={branch.phone ? 'text-ink' : 'text-muted'}>
                {branch.phone ?? 'Not set'}
              </dd>
            </div>
          </div>
        </dl>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-line/70 pt-4">
        <Button
          variant="secondary"
          onClick={() => onEdit(branch)}
          className="min-h-[36px] w-full px-3 text-[13px] font-semibold"
        >
          <Pencil aria-hidden="true" className="size-3.5 shrink-0" />
          <span>Edit</span>
        </Button>
        <ActiveButton
          listName="branches"
          path="/branches"
          row={branch}
          name={branch.name}
          warning="Customers cannot choose this branch any more. A branch with active cars stays active."
          reactivateNote="This branch will be reactivated."
        />
      </div>
    </article>
  );
}

function BranchList({ branches, onEdit }) {
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {branches.map((branch) => (
        <BranchCard key={branch.id} branch={branch} onEdit={onEdit} />
      ))}
    </div>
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
      <title>Branches | AK Motors</title>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
          Branches
        </h1>
        <Button variant="accent" onClick={() => setEditedBranch({})}>
          <Plus aria-hidden="true" className="size-4 shrink-0" />
          <span>Add branch</span>
        </Button>
      </div>
      {branches.isPending && <BranchesSkeleton />}
      {branches.isError && (
        <LoadError message={branches.error.message} onRetry={branches.refetch} />
      )}
      {branches.isSuccess && <BranchList branches={branches.data} onEdit={setEditedBranch} />}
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
