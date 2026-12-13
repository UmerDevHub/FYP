import { DOCUMENT_TYPES } from '@v360/shared/constants';
import { AlertCircle, CheckCircle2, Eye, FileText } from 'lucide-react';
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
    <li className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="font-heading text-[15px] font-bold text-petrol">
          {TYPE_LABELS[document.docType]}
        </span>
        {document.isVerified && <Badge tone="pass">Checked</Badge>}
        {!document.isVerified && <Badge tone="warn">Not checked</Badge>}
        <span className="text-[13px] text-muted">Added on {formatDate(document.createdAt)}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => onOpen(document)}
          className="min-h-[36px] px-3 text-[13px] font-semibold"
        >
          <Eye aria-hidden="true" className="size-3.5 shrink-0" />
          <span>Open</span>
        </Button>
        {canEdit && (
          <Button
            variant="secondary"
            isBusy={markDocument.isPending}
            onClick={() =>
              markDocument.mutate({ id: document.id, isVerified: !document.isVerified })
            }
            className="min-h-[36px] px-3 text-[13px] font-semibold"
          >
            <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{document.isVerified ? 'Mark as not checked' : 'Mark as checked'}</span>
          </Button>
        )}
      </div>
    </li>
  );
}

// Adding a document of a type that is already there replaces the old one (UC-18).
function AddDocument({ vehicleId }) {
  const [docType, setDocType] = useState(DOCUMENT_TYPES[0]);
  const uploadDocument = useUploadDocument(vehicleId, docType);

  return (
    <div className="mt-5 border-t border-line/70 pt-5">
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
    <section className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <h2 className="flex items-center gap-2 border-b border-line/70 pb-3 font-heading text-[16px] font-bold text-petrol">
        <FileText aria-hidden="true" className="size-4 shrink-0 text-petrol" />
        <span>Documents</span>
      </h2>
      {documents.isPending && <LoadingText>Loading the documents.</LoadingText>}
      {documents.isError && (
        <LoadError message={documents.error.message} onRetry={documents.refetch} />
      )}
      {documents.isSuccess && documents.data.length === 0 && (
        <p className="mt-4 rounded-xl border border-dashed border-line bg-paper/45 px-4 py-6 text-center text-[14px] text-muted">
          No documents yet.
        </p>
      )}
      {documents.isSuccess && documents.data.length > 0 && (
        <ul className="mt-2 divide-y divide-line">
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
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{openDocument.error.message}</span>
        </div>
      )}
      {canEdit && <AddDocument vehicleId={vehicleId} />}
      {openFile && (
        <Dialog isOpen onClose={() => setOpenFile(null)} title={openFile.title}>
          <img
            src={openFile.address}
            alt={openFile.title}
            className="w-full rounded-xl border border-line"
          />
          <div className="mt-4 flex justify-end">
            <Button variant="secondary" onClick={() => setOpenFile(null)}>
              Close
            </Button>
          </div>
        </Dialog>
      )}
    </section>
  );
}
