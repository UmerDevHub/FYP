import { editUserSchema, newUserSchema } from '@v360/shared/schemas';
import LoadingText from '../../components/LoadingText.jsx';
import { Dialog } from '../../components/feedback.jsx';
import { useAllBranches } from './adminHooks.js';
import RowForm from './RowForm.jsx';
import { ROLE_OPTIONS } from './roleOptions.js';

function makeBranchOptions(branches) {
  const options = [{ value: '', label: 'No branch' }];
  for (const branch of branches) {
    options.push({ value: branch.id, label: `${branch.name}, ${branch.city}` });
  }
  return options;
}

// A new user (no id) gets an e-mail with a link to set the password. The e-mail of an existing
// user cannot be changed here.
export default function UserDialog({ user, onClose, onSaved }) {
  const branches = useAllBranches();
  const isNew = user.id === undefined;

  let title = `Edit ${user.name}`;
  let schema = editUserSchema;
  let message = 'User saved.';
  const fields = [{ name: 'name', label: 'Name' }];
  if (isNew) {
    title = 'Add a user';
    schema = newUserSchema;
    message = 'User added. An e-mail with a link to set the password was sent.';
    fields.push({ name: 'email', label: 'E-mail' });
  }
  fields.push(
    { name: 'phone', label: 'Mobile number' },
    { name: 'role', label: 'Role', options: ROLE_OPTIONS },
    { name: 'branchId', label: 'Branch', options: makeBranchOptions(branches.data ?? []) },
  );

  return (
    <Dialog isOpen onClose={onClose} title={title}>
      {branches.isPending && <LoadingText>Loading the branches.</LoadingText>}
      {branches.isSuccess && (
        <RowForm
          schema={schema}
          fields={fields}
          startValues={{
            name: user.name ?? '',
            email: user.email ?? '',
            phone: user.phone ?? '',
            role: user.role,
            branchId: user.branchId ?? '',
          }}
          listName="users"
          path="/users"
          rowId={user.id}
          saveLabel="Save user"
          onSaved={() => onSaved(message)}
          onCancel={onClose}
        />
      )}
    </Dialog>
  );
}
