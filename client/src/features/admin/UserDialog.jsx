import { editUserSchema, newUserSchema } from '@v360/shared/schemas';
import LoadingText from '../../components/LoadingText.jsx';
import LoadError from '../../components/LoadError.jsx';
import { Dialog } from '../../components/feedback.jsx';
import { useAllBranches } from './adminHooks.js';
import RowForm from './RowForm.jsx';
import { ROLE_OPTIONS } from './roleOptions.js';
import { textOf } from '../../lib/format.js';

// A new user (no id) gets an e-mail with a link to set the password. The e-mail of an existing
// user cannot be changed here.
export default function UserDialog({ user, onClose, onSaved }) {
  const branches = useAllBranches();
  const isNew = user.id === undefined;

  // A new user types the e-mail; the e-mail of an existing user is only shown.
  let email = {
    name: 'emailDisplay',
    label: 'Email',
    readOnlyValue: user.email,
    hint: 'The email of an account cannot be changed.',
  };
  let formSchema = editUserSchema;
  let dialogTitle = `Edit ${user.name}`;
  let saveLabel = 'Save changes';
  let savedMessage = 'User saved.';
  if (isNew) {
    email = {
      name: 'email',
      label: 'Email',
      type: 'email',
      hint: 'A link to set the password is sent to this address.',
    };
    formSchema = newUserSchema;
    dialogTitle = 'Add a user';
    saveLabel = 'Add user';
    savedMessage = 'User added. The link to set a password was sent.';
  }

  const branchOptions = [{ value: '', label: 'No branch' }];
  if (branches.data) {
    for (const branch of branches.data) {
      let label = `${branch.name}, ${branch.city}`;
      if (!branch.isActive) {
        label += ' (inactive)';
      }
      branchOptions.push({ value: branch.id, label });
    }
  }
  const fields = [
    { name: 'name', label: 'Name' },
    email,
    { name: 'phone', label: 'Mobile number', type: 'tel', placeholder: '0300-1234567' },
    { name: 'role', label: 'Role', options: ROLE_OPTIONS },
    {
      name: 'branchId',
      label: 'Branch',
      options: branchOptions,
      hint: 'Only sales staff and branch managers belong to a branch.',
    },
  ];

  return (
    <Dialog isOpen onClose={onClose} title={dialogTitle}>
      {branches.isPending && <LoadingText>Loading the branches.</LoadingText>}
      {branches.isError && (
        <LoadError message={branches.error.message} onRetry={branches.refetch} />
      )}
      {branches.isSuccess && (
        <RowForm
          schema={formSchema}
          fields={fields}
          startValues={{
            name: textOf(user.name),
            email: textOf(user.email),
            phone: textOf(user.phone),
            role: user.role,
            branchId: textOf(user.branchId),
          }}
          listName="users"
          path="/users"
          rowId={user.id}
          saveLabel={saveLabel}
          onSaved={() => onSaved(savedMessage)}
          onCancel={onClose}
        />
      )}
    </Dialog>
  );
}
