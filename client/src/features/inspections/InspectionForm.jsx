import { LIMITS } from '@v360/shared/constants';
import { useState } from 'react';
import { FormError } from '../../components/staff/FormParts.jsx';
import { Button } from '../../components/ui.jsx';
import { useLeaveWarning } from '../../lib/useLeaveWarning.js';
import ChecklistSection from './ChecklistSection.jsx';
import { useSaveDraft, useSubmitInspection } from './inspectionHooks.js';
import NotesSection from './NotesSection.jsx';
import PhotosSection from './PhotosSection.jsx';
import ReportSummary from './ReportSummary.jsx';
import { textOf } from '../../lib/format.js';

// answers: { [checklistItemId]: { result, remarks } }
function answersFromResults(results) {
  const answers = {};
  for (const result of results) {
    let remarks = '';
    if (result.remarks) {
      remarks = result.remarks;
    }
    answers[result.checklistItemId] = { result: result.result, remarks };
  }
  return answers;
}

function resultsFromAnswers(answers) {
  const results = [];
  for (const [itemId, answer] of Object.entries(answers)) {
    if (answer.result) {
      results.push({
        checklistItemId: Number(itemId),
        result: answer.result,
        remarks: answer.remarks,
      });
    }
  }
  return results;
}

function Progress({ answered, total, photoCount }) {
  let tone = 'info';
  if (answered === total) {
    tone = 'pass';
  }
  let percent = 0;
  if (total > 0) {
    percent = (answered / total) * 100;
  }

  return (
    <div className="ws-card px-5 py-3">
      <p role="status" className="flex flex-wrap justify-between gap-x-6 gap-y-1 text-petrol">
        <span>
          <span className="font-medium">
            {answered} of {total}
          </span>{' '}
          checks done
        </span>
        <span>
          <span className="font-medium">{photoCount}</span> of at least{' '}
          {LIMITS.MIN_INSPECTION_PHOTOS} photos added
        </span>
      </p>
      <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div
          data-tone={tone}
          className="ws-mark h-full rounded-full"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function InspectionForm({ inspection, isEditable, onMessage }) {
  const [answers, setAnswers] = useState(answersFromResults(inspection.results));
  const [notes, setNotes] = useState({
    mileageKm: textOf(inspection.mileageKm),
    documentsVerified: inspection.documentsVerified,
    documentNotes: textOf(inspection.documentNotes),
    damageNotes: textOf(inspection.damageNotes),
  });
  const [hasUnsavedAnswers, setHasUnsavedAnswers] = useState(false);
  useLeaveWarning(hasUnsavedAnswers);
  const saveDraft = useSaveDraft(inspection.id);
  const submitInspection = useSubmitInspection(inspection.id);

  function updateAnswer(itemId, answer) {
    setAnswers({ ...answers, [itemId]: answer });
    setHasUnsavedAnswers(true);
  }

  function updateNote(name, value) {
    setNotes({ ...notes, [name]: value });
    setHasUnsavedAnswers(true);
  }

  function makeDraft() {
    return { ...notes, results: resultsFromAnswers(answers) };
  }

  function save() {
    saveDraft.mutate(makeDraft(), {
      onSuccess: () => {
        setHasUnsavedAnswers(false);
        onMessage('Draft saved.');
      },
    });
  }

  // The latest answers are saved first, then the inspection is submitted.
  function submit() {
    saveDraft.mutate(makeDraft(), {
      onSuccess: () => {
        setHasUnsavedAnswers(false);
        submitInspection.mutate(undefined, {
          onSuccess: () => onMessage('Inspection submitted. The manager has been told.'),
        });
      },
    });
  }

  const results = resultsFromAnswers(answers);
  const totalChecks = inspection.checklist.length;
  const isBusy = saveDraft.isPending || submitInspection.isPending;

  // The server lists what is still missing when the inspection cannot be submitted yet.
  let missing;
  const submitError = submitInspection.error;
  if (submitError && submitError.details) {
    missing = submitError.details.missing;
  }

  let saveText = 'Everything is saved.';
  if (hasUnsavedAnswers) {
    saveText = 'You have changes that are not saved.';
  }
  let saveButtonText = 'Save draft';
  if (saveDraft.isPending) {
    saveButtonText = 'Saving…';
  }
  let submitButtonText = 'Submit inspection';
  if (submitInspection.isPending) {
    submitButtonText = 'Submitting…';
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {isEditable ? (
        <Progress
          answered={results.length}
          total={totalChecks}
          photoCount={inspection.photos.length}
        />
      ) : (
        <div className="ws-card overflow-hidden">
          <ReportSummary results={results.map((item) => item.result)} />
        </div>
      )}

      <ChecklistSection
        checklist={inspection.checklist}
        answers={answers}
        onAnswer={updateAnswer}
        isEditable={isEditable}
      />
      <NotesSection notes={notes} onChange={updateNote} isEditable={isEditable} />
      <PhotosSection inspection={inspection} isEditable={isEditable} />

      {isEditable && (
        <div className="ws-card sticky bottom-3 z-20 flex flex-col gap-3 px-5 py-3 shadow-(--ws-shadow)!">
          {missing ? (
            <div role="alert" className="max-h-40 overflow-y-auto text-(length:--ws-note)">
              <p className="font-medium text-fail">{submitInspection.error.message}</p>
              <ul className="mt-1 list-disc pl-5">
                {missing.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ) : (
            <FormError error={submitInspection.error} />
          )}
          <FormError error={saveDraft.error} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-(length:--ws-note) text-muted">
              {saveText}
            </p>
            <div className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
              <Button variant="secondary" disabled={isBusy} onClick={save}>
                {saveButtonText}
              </Button>
              <Button variant="accent" disabled={isBusy} onClick={submit}>
                {submitButtonText}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
