import { DOCUMENT_TYPES } from '@v360/shared/constants';
import { useEffect, useState } from 'react';
import PhotoUpload from '../../components/PhotoUpload.jsx';
import { Dialog } from '../../components/feedback.jsx';
import DataTable, {
  TableEmpty,
  TableError,
  TableSkeleton,
} from '../../components/staff/DataTable.jsx';
import { FormActions } from '../../components/staff/FormParts.jsx';
import Section from '../../components/staff/Section.jsx';
import { Badge, Button, Select } from '../../components/ui.jsx';
import { formatDate } from '../../lib/format.js';
import {
  useDocuments,
  useMarkDocument,
  useOpenDocument,
  useUploadDocument,
} from './documentHooks.js';

const TYPE_LABELS = {
  registration_book: 'Registration book',
  token_tax: 'Token tax',
  other: 'Other document',
};

const TYPE_OPTIONS = DOCUMENT_TYPES.map((type) => ({ value: type, label: TYPE_LABELS[type] }));

// Adding a document of a type that is already there replaces the old one.
function AddDocument({ vehicleId }) {
  const [docType, setDocType] = useState(DOCUMENT_TYPES[0]);
  const uploadDocument = useUploadDocument(vehicleId, docType);

  return (
    <Section title="Add a document">
      <Select
        label="Type of document"
        hint="A new file of the same type replaces the old one."
        options={TYPE_OPTIONS}
        value={docType}
        onChange={(event) => setDocType(event.target.value)}
      />
      <PhotoUpload uploadPhoto={uploadDocument} buttonLabel="Add document" />
    </Section>
  );
}

export default function DocumentsSection({ vehicleId, canEdit }) {
  const documents = useDocuments(vehicleId);
  const openDocument = useOpenDocument(vehicleId);
  const markDocument = useMarkDocument(vehicleId);
  const [openFile, setOpenFile] = useState(null);

  // The picture is taken out of the browser's memory when the dialog closes.
  useEffect(() => {
    if (!openFile) return undefined;
    return () => URL.revokeObjectURL(openFile.address);
  }, [openFile]);

  function handleOpen(document) {
    openDocument.mutate(document.id, {
      onSuccess: (file) => {
        const address = URL.createObjectURL(file);
        setOpenFile({ address, title: TYPE_LABELS[document.docType] });
      },
    });
  }

  const columns = [
    {
      key: 'type',
      label: 'Document',
      isMain: true,
      render: (item) => (
        <span className="font-medium text-petrol">{TYPE_LABELS[item.docType]}</span>
      ),
    },
    {
      key: 'checked',
      label: 'Status',
      render: (item) => (
        <Badge tone={item.isVerified ? 'pass' : 'warn'}>
          {item.isVerified ? 'Checked' : 'Not checked'}
        </Badge>
      ),
    },
    { key: 'added', label: 'Added', render: (item) => formatDate(item.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      isActions: true,
      render: (item) => (
        <span className="inline-flex flex-wrap gap-2">
          <button
            type="button"
            aria-label={`Open the ${TYPE_LABELS[item.docType].toLowerCase()}`}
            onClick={() => handleOpen(item)}
            className="ws-button"
          >
            Open
          </button>
          {canEdit && (
            <button
              type="button"
              disabled={markDocument.isPending}
              onClick={() => markDocument.mutate({ id: item.id, isVerified: !item.isVerified })}
              className="ws-button"
            >
              {item.isVerified ? 'Mark as not checked' : 'Mark as checked'}
            </button>
          )}
        </span>
      ),
    },
  ];
  const error = openDocument.error ?? markDocument.error;

  return (
    <div className="flex flex-col gap-5">
      <Section title="Documents" text="Only the staff of this branch can open them" isFlush>
        {documents.isPending && <TableSkeleton label="Loading the documents." />}
        {documents.isError && (
          <TableError message={documents.error.message} onRetry={documents.refetch} />
        )}
        {documents.data?.length === 0 && <TableEmpty message="No documents yet." />}
        {documents.data?.length > 0 && (
          <DataTable caption="Documents" columns={columns} rows={documents.data} />
        )}
        {error && (
          <p
            role="alert"
            className="border-t border-line px-5 py-2.5 text-(length:--ws-note) text-fail"
          >
            {error.message}
          </p>
        )}
      </Section>
      {canEdit && <AddDocument vehicleId={vehicleId} />}
      {openFile && (
        <Dialog isOpen onClose={() => setOpenFile(null)} title={openFile.title}>
          <img
            src={openFile.address}
            alt={openFile.title}
            className="mb-4 w-full rounded-control border border-line"
          />
          <FormActions>
            <Button variant="secondary" onClick={() => setOpenFile(null)}>
              Close
            </Button>
          </FormActions>
        </Dialog>
      )}
    </div>
  );
}
