import { LIMITS } from '@v360/shared/constants';
import { useState } from 'react';
import { Button } from '../../components/ui.jsx';
import { useLeaveWarning } from '../../lib/useLeaveWarning.js';
import ChecklistSection from './ChecklistSection.jsx';
import { useSaveDraft, useSubmitInspection } from './inspectionHooks.js';
import NotesSection from './NotesSection.jsx';
import PhotosSection from './PhotosSection.jsx';

// The saved answers, in the shape the form uses: { [checklistItemId]: { result, remarks } }.
function answersFromResults(results) {
  const answers = {};
  for (const result of results) {
    answers[result.checklistItemId] = { result: result.result, remarks: result.remarks ?? '' };
  }
  return answers;
}

// The answers, in the shape the server wants (only items that have an answer).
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

export default function InspectionForm({ inspection, isEditable, onMessage }) {
  const [answers, setAnswers] = useState(answersFromResults(inspection.results));
  const [notes, setNotes] = useState({
    mileageKm: inspection.mileageKm ?? '',
    documentsVerified: inspection.documentsVerified,
    documentNotes: inspection.documentNotes ?? '',
    damageNotes: inspection.damageNotes ?? '',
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

  const answeredCount = resultsFromAnswers(answers).length;
  const missing = submitInspection.error?.details?.missing;

  return (
    <>
      <p className="mt-4 font-semibold" role="status">
        {answeredCount} of {inspection.checklist.length} checks done. {inspection.photos.length} of
        at least {LIMITS.MIN_INSPECTION_PHOTOS} photos added.
      </p>
      <ChecklistSection
        checklist={inspection.checklist}
        answers={answers}
        onAnswer={updateAnswer}
        isEditable={isEditable}
      />
      <NotesSection notes={notes} onChange={updateNote} isEditable={isEditable} />
      <PhotosSection inspection={inspection} isEditable={isEditable} />
      {isEditable && (
        <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6">
          {missing && (
            <div role="alert" className="text-fail">
              <p className="font-semibold">{submitInspection.error.message}</p>
              <ul className="mt-1 list-disc pl-6">
                {missing.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}
          {submitInspection.isError && !missing && (
            <p role="alert" className="font-semibold text-fail">
              {submitInspection.error.message}
            </p>
          )}
          {saveDraft.isError && (
            <p role="alert" className="font-semibold text-fail">
              {saveDraft.error.message}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" isBusy={saveDraft.isPending} onClick={save}>
              Save draft
            </Button>
            <Button isBusy={submitInspection.isPending} onClick={submit}>
              Submit inspection
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
