import { isProblem, RESULT_ICONS, resultLabel, resultTone } from './resultWords.js';

// Only fair and poor colour the word, so they stand out in a long list.
export default function ResultWord({ result }) {
  const Icon = RESULT_ICONS[result];
  return (
    <span
      data-tone={resultTone(result)}
      className={`shrink-0 ${isProblem(result) ? 'ws-tone font-medium' : 'text-muted'}`}
    >
      <Icon
        aria-hidden="true"
        weight="fill"
        className="ws-tone mr-1.5 inline-block size-[18px] align-[-4px]"
      />
      {resultLabel(result)}
    </span>
  );
}
