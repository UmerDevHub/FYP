import { INSPECTION_RESULT, LIMITS } from '@v360/shared/constants';
import { AlertCircle, Camera, CheckCircle2, CircleAlert, CircleX } from 'lucide-react';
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

function countByResult(answers, checklist) {
  const counts = { good: 0, fair: 0, poor: 0 };
  for (const item of checklist) {
    const result = answers[item.id]?.result;
    if (result === INSPECTION_RESULT.GOOD) counts.good += 1;
    if (result === INSPECTION_RESULT.FAIR) counts.fair += 1;
    if (result === INSPECTION_RESULT.POOR) counts.poor += 1;
  }
  return counts;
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
  const totalChecks = inspection.checklist.length;
  const progressPercent = totalChecks > 0 ? Math.round((answeredCount / totalChecks) * 100) : 0;
  const missing = submitInspection.error?.details?.missing;
  const summaryCounts = countByResult(answers, inspection.checklist);

  return (
    <>
      <div className="mt-5 rounded-2xl border border-line bg-white p-4 shadow-2xs">
        <p className="text-[14px] font-semibold text-petrol" role="status">
          {answeredCount} of {totalChecks} checks done. {inspection.photos.length} of at least{' '}
          {LIMITS.MIN_INSPECTION_PHOTOS} photos added.
        </p>
        {isEditable ? (
          <>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-paper">
              <div
                className="h-full rounded-full bg-petrol transition-[width]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] font-semibold text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden="true" className="size-4 text-pass" />
                <span>
                  {answeredCount} / {totalChecks} Checks
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Camera aria-hidden="true" className="size-4 text-petrol" />
                <span>
                  {inspection.photos.length} / {LIMITS.MIN_INSPECTION_PHOTOS} Photos
                </span>
              </span>
            </div>
          </>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2 text-[12.5px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-pass/25 bg-pass/10 px-2.5 py-0.5 text-pass">
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
              <span>{summaryCounts.good} Good</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/60 bg-amber-tint px-2.5 py-0.5 text-warn">
              <CircleAlert aria-hidden="true" className="size-3.5" />
              <span>{summaryCounts.fair} Fair</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-fail/25 bg-fail/10 px-2.5 py-0.5 text-fail">
              <CircleX aria-hidden="true" className="size-3.5" />
              <span>{summaryCounts.poor} Poor</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-0.5 text-petrol">
              <Camera aria-hidden="true" className="size-3.5" />
              <span>{inspection.photos.length} Photos</span>
            </span>
          </div>
        )}
      </div>

      {isEditable && missing && (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-fail/30 bg-fail/10 p-4 text-[13.5px] text-fail"
        >
          <p className="flex items-center gap-2 font-bold">
            <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
            <span>{submitInspection.error.message}</span>
          </p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-6 font-medium">
            {missing.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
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
        <div className="sticky bottom-3 z-20 mt-6 flex flex-col gap-3 rounded-2xl bg-petrol px-4 py-3 text-paper shadow-dialog">
          {submitInspection.isError && !missing && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-fail px-3.5 py-2 text-[13px] font-semibold text-white"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{submitInspection.error.message}</span>
            </div>
          )}
          {saveDraft.isError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-fail px-3.5 py-2 text-[13px] font-semibold text-white"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{saveDraft.error.message}</span>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold">
              {hasUnsavedAnswers ? (
                <>
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-amber" />
                  <span className="text-amber">Unsaved changes</span>
                </>
              ) : (
                <span className="text-paper/80">Ready to save or submit</span>
              )}
            </div>
            <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
              <Button
                variant="secondary"
                isBusy={saveDraft.isPending}
                onClick={save}
                className="flex-1 sm:flex-none"
              >
                {saveDraft.isPending ? 'Saving…' : 'Save draft'}
              </Button>
              <Button
                variant="accent"
                isBusy={submitInspection.isPending}
                onClick={submit}
                className="flex-1 sm:flex-none"
              >
                {submitInspection.isPending ? 'Submitting…' : 'Submit inspection'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
