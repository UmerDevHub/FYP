import { DOCUMENT_TYPES } from '@v360/shared/constants';
import { useEffect, useState } from 'react';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import PhotoUpload from '../../components/PhotoUpload.jsx';
import { Dialog } from '../../components/feedback.jsx';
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

const TYPE_OPTIONS = [];
for (const type of DOCUMENT_TYPES) {
  TYPE_OPTIONS.push({ value: type, label: TYPE_LABELS[type] });
}

function DocumentRow({ vehicleId, document, canEdit, onOpen }) {
  const markDocument = useMarkDocument(vehicleId);

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <span className="font-semibold">{TYPE_LABELS[document.docType]}</span>
      {document.isVerified && <Badge tone="pass">Checked</Badge>}
      {!document.isVerified && <Badge tone="warn">Not checked</Badge>}
      <span className="text-small text-muted">Added on {formatDate(document.createdAt)}</span>
      <Button variant="secondary" onClick={() => onOpen(document)}>
        Open
      </Button>
      {canEdit && (
        <Button
          variant="secondary"
          isBusy={markDocument.isPending}
          onClick={() => markDocument.mutate({ id: document.id, isVerified: !document.isVerified })}
        >
          {document.isVerified ? 'Mark as not checked' : 'Mark as checked'}
        </Button>
      )}
    </li>
  );
}

// Adding a document of a type that is already there replaces the old one (UC-18).
function AddDocument({ vehicleId }) {
  const [docType, setDocType] = useState(DOCUMENT_TYPES[0]);
  const uploadDocument = useUploadDocument(vehicleId, docType);

  return (
    <div className="mt-4">
      <Select
        label="Type of document"
        hint="A new file of the same type replaces the old one."
        options={TYPE_OPTIONS}
        value={docType}
        onChange={(event) => setDocType(event.target.value)}
      />
      <PhotoUpload uploadPhoto={uploadDocument} buttonLabel="Add document" />
    </div>
  );
}

// FR-SS-02: the papers of a car, for the staff of the branch only.
export default function DocumentsSection({ vehicleId, canEdit }) {
  const documents = useDocuments(vehicleId);
  const openDocument = useOpenDocument(vehicleId);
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

  return (
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="text-section">Documents</h2>
      {documents.isPending && <LoadingText>Loading the documents.</LoadingText>}
      {documents.isError && (
        <LoadError message={documents.error.message} onRetry={documents.refetch} />
      )}
      {documents.isSuccess && documents.data.length === 0 && (
        <p className="mt-2 text-muted">No documents yet.</p>
      )}
      {documents.isSuccess && documents.data.length > 0 && (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {documents.data.map((document) => (
            <DocumentRow
              key={document.id}
              vehicleId={vehicleId}
              document={document}
              canEdit={canEdit}
              onOpen={handleOpen}
            />
          ))}
        </ul>
      )}
      {openDocument.isError && (
        <p role="alert" className="mt-4 font-semibold text-fail">
          {openDocument.error.message}
        </p>
      )}
      {canEdit && <AddDocument vehicleId={vehicleId} />}
      {openFile && (
        <Dialog isOpen onClose={() => setOpenFile(null)} title={openFile.title}>
          <img src={openFile.address} alt={openFile.title} className="w-full" />
          <div className="mt-4">
            <Button variant="secondary" onClick={() => setOpenFile(null)}>
              Close
            </Button>
          </div>
        </Dialog>
      )}
    </section>
  );
}
