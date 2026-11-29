import { INSPECTION_RESULT, INSPECTION_RESULTS } from '@v360/shared/constants';
import ResultMark, { RESULT_LOOKS } from '../../components/ResultMark.jsx';
import { Field } from '../../components/ui.jsx';
import { groupByCategory } from '../../lib/groupByCategory.js';

// One-tap buttons, at least 44 px high, so the form works on a tablet (docs/design.md).
function ResultButtons({ item, answer, onAnswer }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={item.name}>
      {INSPECTION_RESULTS.map((result) => {
        const isChosen = answer.result === result;
        const look = isChosen
          ? 'border-petrol bg-petrol text-paper'
          : 'border-line bg-paper text-ink';
        return (
          <button
            key={result}
            type="button"
            aria-pressed={isChosen}
            onClick={() => onAnswer(item.id, { ...answer, result })}
            className={`min-h-target rounded-control border px-4 font-semibold ${look}`}
          >
            {RESULT_LOOKS[result].label}
          </button>
        );
      })}
    </div>
  );
}

function ChecklistItem({ item, answer, onAnswer, isEditable }) {
  const needsRemark =
    answer.result === INSPECTION_RESULT.FAIR || answer.result === INSPECTION_RESULT.POOR;

  if (!isEditable) {
    return (
      <li className="flex flex-wrap justify-between gap-2 py-3">
        <span>{item.name}</span>
        <span className="flex flex-wrap gap-2">
          {answer.result ? <ResultMark result={answer.result} /> : 'No answer'}
          {answer.remarks && <span>{answer.remarks}</span>}
        </span>
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-2 py-3">
      <span className="font-semibold">{item.name}</span>
      <ResultButtons item={item} answer={answer} onAnswer={onAnswer} />
      {needsRemark && (
        <Field
          label={`What did you see? (${item.name})`}
          value={answer.remarks ?? ''}
          onChange={(event) => onAnswer(item.id, { ...answer, remarks: event.target.value })}
        />
      )}
    </li>
  );
}

// answers: { [checklistItemId]: { result, remarks } }
export default function ChecklistSection({ checklist, answers, onAnswer, isEditable }) {
  return (
    <section className="mt-8">
      <h2 className="text-section">Checklist</h2>
      {groupByCategory(checklist).map((group) => (
        <div key={group.category} className="mt-4">
          <h3 className="text-card">{group.category}</h3>
          <ul className="divide-y divide-line border-y border-line">
            {group.items.map((item) => (
              <ChecklistItem
                key={item.id}
                item={item}
                answer={answers[item.id] ?? {}}
                onAnswer={onAnswer}
                isEditable={isEditable}
              />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
