import { INSPECTION_RESULT, INSPECTION_RESULTS } from '@v360/shared/constants';
import { Check, ClipboardCheck } from 'lucide-react';
import ResultMark, { RESULT_LOOKS } from '../../components/ResultMark.jsx';
import { Field } from '../../components/ui.jsx';
import { groupByCategory } from '../../lib/groupByCategory.js';

const SELECTED_LOOKS = {
  [INSPECTION_RESULT.GOOD]: 'border-pass bg-pass text-white shadow-2xs',
  [INSPECTION_RESULT.FAIR]: 'border-amber bg-amber text-ink shadow-2xs',
  [INSPECTION_RESULT.POOR]: 'border-fail bg-fail text-white shadow-2xs',
  [INSPECTION_RESULT.NOT_APPLICABLE]: 'border-petrol bg-petrol text-paper shadow-2xs',
};

function categoryId(category) {
  return `checklist-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

// One-tap buttons, at least 44 px high, so the form works on a tablet (docs/design.md).
function ResultButtons({ item, answer, onAnswer }) {
  return (
    <div
      className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
      role="group"
      aria-label={item.name}
    >
      {INSPECTION_RESULTS.map((result) => {
        const isChosen = answer.result === result;
        const { label, Icon } = RESULT_LOOKS[result];
        const look = isChosen
          ? SELECTED_LOOKS[result]
          : 'border-line bg-white text-ink hover:border-petrol/40 hover:bg-paper';
        return (
          <button
            key={result}
            type="button"
            aria-pressed={isChosen}
            onClick={() => onAnswer(item.id, { ...answer, result })}
            className={`inline-flex min-h-target cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3.5 text-[13.5px] font-semibold transition-colors ${look}`}
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

function ChecklistItem({ item, index, answer, onAnswer, isEditable }) {
  const needsRemark =
    answer.result === INSPECTION_RESULT.FAIR || answer.result === INSPECTION_RESULT.POOR;

  if (!isEditable) {
    let rowTone = '';
    if (answer.result === INSPECTION_RESULT.FAIR) rowTone = 'bg-amber-tint/45';
    if (answer.result === INSPECTION_RESULT.POOR) rowTone = 'bg-fail/5';

    return (
      <li
        className={`flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 ${rowTone}`}
      >
        <div className="flex min-w-0 items-baseline gap-2.5">
          <span className="w-5 shrink-0 text-[12.5px] font-semibold text-muted tabular-nums">
            {index + 1}.
          </span>
          <span className="font-medium text-ink">{item.name}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 pl-7 sm:justify-end sm:pl-0">
          {answer.result ? (
            <ResultMark result={answer.result} />
          ) : (
            <span className="text-[13px] text-muted">No answer</span>
          )}
          {answer.remarks && <span className="text-[13px] text-muted">{answer.remarks}</span>}
        </div>
      </li>
    );
  }

  return (
    <li className="grid gap-3 px-4 py-3.5 sm:px-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-6">
      <div className="flex items-baseline gap-2">
        <span className="w-5 shrink-0 text-[13px] font-medium text-muted tabular-nums">
          {index + 1}.
        </span>
        <span className="text-[14.5px] font-medium text-petrol">{item.name}</span>
      </div>
      <ResultButtons item={item} answer={answer} onAnswer={onAnswer} />
      {needsRemark && (
        <Field
          wrapperClassName="lg:col-span-2"
          label={`What did you see? (${item.name})`}
          placeholder="Describe what you noticed…"
          value={answer.remarks ?? ''}
          onChange={(event) => onAnswer(item.id, { ...answer, remarks: event.target.value })}
        />
      )}
    </li>
  );
}

// answers: { [checklistItemId]: { result, remarks } }
export default function ChecklistSection({ checklist, answers, onAnswer, isEditable }) {
  const groups = groupByCategory(checklist);

  function jumpToCategory(category) {
    document
      .getElementById(categoryId(category))
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section className="mt-6">
      <h2 className="sr-only">Checklist</h2>

      {groups.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {groups.map((group) => {
            const doneCount = group.items.filter((item) =>
              Boolean(answers[item.id]?.result),
            ).length;
            const isComplete = doneCount === group.items.length;
            return (
              <button
                key={group.category}
                type="button"
                onClick={() => jumpToCategory(group.category)}
                className={`flex shrink-0 cursor-pointer flex-col items-start rounded-xl border px-3.5 py-2 text-left transition-colors ${
                  isComplete
                    ? 'border-pass/35 bg-pass/10 text-pass'
                    : 'border-line bg-white text-ink hover:border-petrol/40 hover:bg-paper'
                }`}
              >
                <span className="text-[13px] font-bold text-petrol">{group.category}</span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-[12px] font-semibold text-muted">
                  <span>
                    {doneCount} / {group.items.length}
                  </span>
                  {isComplete && <Check aria-hidden="true" className="size-3.5 text-pass" />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-5">
        {groups.map((group) => {
          const doneCount = group.items.filter((item) => Boolean(answers[item.id]?.result)).length;
          return (
            <div
              key={group.category}
              id={categoryId(group.category)}
              className="scroll-mt-20 overflow-hidden rounded-2xl border border-line bg-white shadow-2xs"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line bg-paper/45 px-4 py-3 sm:px-5">
                <h3 className="flex items-center gap-2 font-heading text-[16px] font-bold text-petrol">
                  <ClipboardCheck aria-hidden="true" className="size-4 shrink-0 text-petrol" />
                  <span>{group.category}</span>
                </h3>
                <span className="text-[12.5px] font-semibold text-muted">
                  {doneCount} / {group.items.length}
                </span>
              </div>
              <ul className="divide-y divide-line">
                {group.items.map((item, index) => (
                  <ChecklistItem
                    key={item.id}
                    item={item}
                    index={index}
                    answer={answers[item.id] ?? {}}
                    onAnswer={onAnswer}
                    isEditable={isEditable}
                  />
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
