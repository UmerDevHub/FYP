import { INSPECTION_RESULTS } from '@v360/shared/constants';
import { CheckCircleIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import Section from '../../components/staff/Section.jsx';
import { TableEmpty } from '../../components/staff/DataTable.jsx';
import { FilterSelect } from '../../components/staff/Toolbar.jsx';
import ViewTabs from '../../components/staff/ViewTabs.jsx';
import { Field } from '../../components/ui.jsx';
import { groupByCategory } from '../../lib/groupByCategory.js';
import ResultWord from './ResultWord.jsx';
import { isProblem, resultLabel, resultTone } from './resultWords.js';
import { textOf } from '../../lib/format.js';

function categoryId(category) {
  return `checklist-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

function checkId(item) {
  return `check-${item.id}`;
}

function ResultButtons({ item, answer, onAnswer }) {
  return (
    <div
      className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap"
      role="group"
      aria-label={item.name}
    >
      {INSPECTION_RESULTS.map((result) => {
        const isChosen = answer.result === result;
        return (
          <button
            key={result}
            type="button"
            data-tone={resultTone(result)}
            aria-pressed={isChosen}
            onClick={() => onAnswer(item.id, { ...answer, result })}
            className={`min-h-target cursor-pointer rounded-control border px-3 text-(length:--ws-note) font-medium ${
              isChosen
                ? 'ws-chosen'
                : 'border-transparent bg-(--ws-fill) text-ink hover:bg-(--ws-fill-strong)'
            }`}
          >
            {resultLabel(result)}
          </button>
        );
      })}
    </div>
  );
}

function CheckToAnswer({ item, answer, onAnswer }) {
  return (
    <li
      id={checkId(item)}
      className="grid scroll-mt-32 gap-x-6 gap-y-2 px-5 py-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
    >
      <span className="text-petrol">{item.name}</span>
      <ResultButtons item={item} answer={answer} onAnswer={onAnswer} />
      {isProblem(answer.result) && (
        <Field
          wrapperClassName="lg:col-span-2"
          label={`What did you see? (${item.name})`}
          value={textOf(answer.remarks)}
          onChange={(event) => onAnswer(item.id, { ...answer, remarks: event.target.value })}
        />
      )}
    </li>
  );
}

function CheckToRead({ item, answer }) {
  return (
    <li className="flex items-baseline justify-between gap-6 px-5 py-2.5">
      <div className="min-w-0">
        <p>{item.name}</p>
        {answer.remarks && (
          <p className="text-(length:--ws-note) break-words text-muted">{answer.remarks}</p>
        )}
      </div>
      {answer.result ? (
        <ResultWord result={answer.result} />
      ) : (
        <span className="shrink-0 text-muted">No answer</span>
      )}
    </li>
  );
}

// answers: { [checklistItemId]: { result, remarks } }
export default function ChecklistSection({ checklist, answers, onAnswer, isEditable }) {
  const [view, setView] = useState('all');

  // The result of a check, or nothing when it has no answer yet
  function resultOf(item) {
    const answer = answers[item.id];
    if (answer) {
      return answer.result;
    }
    return undefined;
  }

  const problems = [];
  let firstOpenCheck;
  for (const item of checklist) {
    if (isProblem(resultOf(item))) {
      problems.push(item);
    }
    if (!resultOf(item) && !firstOpenCheck) {
      firstOpenCheck = item;
    }
  }

  // A reader can look at the problems only
  let shown = checklist;
  if (!isEditable && view === 'problems') {
    shown = problems;
  }
  const groups = groupByCategory(shown);

  function countAnswered(items) {
    let count = 0;
    for (const item of items) {
      if (resultOf(item)) {
        count += 1;
      }
    }
    return count;
  }

  function jumpTo(id) {
    const check = document.getElementById(id);
    if (check) {
      check.scrollIntoView({ block: 'start' });
    }
  }

  function goToOpenCheck() {
    jumpTo(checkId(firstOpenCheck));
    document.querySelector(`#${checkId(firstOpenCheck)} button`).focus({ preventScroll: true });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[16px]">Checklist</h2>
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
          {isEditable && firstOpenCheck && (
            <button
              type="button"
              onClick={goToOpenCheck}
              className="ws-button min-h-target! max-sm:flex-1"
            >
              Next open check
            </button>
          )}
          {groups.length > 1 && (
            <FilterSelect
              label="Go to a part of the checklist"
              value=""
              onChange={jumpTo}
              options={[
                { value: '', label: 'Go to part…' },
                ...groups.map(({ category, items }) => ({
                  value: categoryId(category),
                  label: `${category} (${countAnswered(items)} of ${items.length})`,
                })),
              ]}
            />
          )}
        </div>
      </div>

      {!isEditable && (
        <div className="-mt-2 [&>div]:px-0">
          <ViewTabs
            label="Checks to show"
            current={view}
            onChoose={setView}
            views={[
              { id: 'all', label: 'All checks', count: checklist.length },
              { id: 'problems', label: 'Fair and poor', count: problems.length },
            ]}
          />
        </div>
      )}

      {groups.length === 0 && (
        <div className="ws-card">
          <TableEmpty message="No check is fair or poor." />
        </div>
      )}
      {/* To answer, the checks are one long list. To read, two columns save scrolling. */}
      <div className={isEditable ? 'flex flex-col gap-5' : 'gap-5 xl:columns-2'}>
        {groups.map(({ category, items }) => (
          <Section
            key={category}
            id={categoryId(category)}
            title={category}
            isFlush
            className={isEditable ? '' : 'mb-5 break-inside-avoid'}
            actions={
              isEditable && (
                <span className="flex items-center gap-1.5 text-(length:--ws-note) text-muted tabular-nums">
                  {countAnswered(items) === items.length && (
                    <CheckCircleIcon
                      aria-hidden="true"
                      data-tone="pass"
                      className="ws-tone size-4 shrink-0"
                    />
                  )}
                  {countAnswered(items)} of {items.length} done
                </span>
              )
            }
          >
            <ul className="ws-rows">
              {items.map((item) => {
                let answer = {};
                if (answers[item.id]) {
                  answer = answers[item.id];
                }

                if (isEditable) {
                  return (
                    <CheckToAnswer key={item.id} item={item} answer={answer} onAnswer={onAnswer} />
                  );
                }
                return <CheckToRead key={item.id} item={item} answer={answer} />;
              })}
            </ul>
          </Section>
        ))}
      </div>
    </div>
  );
}
