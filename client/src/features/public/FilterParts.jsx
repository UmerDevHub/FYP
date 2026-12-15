import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { carWord } from '../../lib/carOptions.js';

export function Group({ title, isOpenAtFirst = true, children }) {
  const [isOpen, setIsOpen] = useState(isOpenAtFirst);
  const id = useId();

  let buttonLine = '';
  let arrowTurn = '-rotate-90';
  if (isOpen) {
    buttonLine = 'border-b border-line';
    arrowTurn = '';
  }

  return (
    <section className="border-b border-line last:border-b-0">
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={() => setIsOpen(!isOpen)}
          className={`flex min-h-[41px] w-full cursor-pointer items-center justify-between bg-[#fcfcfc] px-5 font-heading text-[13px] font-bold text-ink uppercase hover:text-plate max-lg:min-h-11 ${buttonLine}`}
        >
          {title}
          <span
            aria-hidden="true"
            className={`border-x-4 border-t-[5px] border-x-transparent border-t-current ${arrowTurn}`}
          />
        </button>
      </h3>
      <div id={id} hidden={!isOpen} className="px-5 py-5">
        {children}
      </div>
    </section>
  );
}

const SHOWN_AT_FIRST = 5;

export function Choices({ name, choices, chosen, onChange }) {
  const [showAll, setShowAll] = useState(false);

  let shown = choices.slice(0, SHOWN_AT_FIRST);
  let moreText = 'more choices...';
  if (showAll) {
    shown = choices;
    moreText = 'fewer choices';
  }

  let chosenText = '';
  if (chosen !== undefined && chosen !== null) {
    chosenText = String(chosen).toLowerCase();
  }

  return (
    <>
      <ul className="space-y-1">
        {shown.map(({ value, count }) => {
          const isChosen = chosenText === String(value).toLowerCase();

          // Clicking the chosen one clears it
          let newValue = value;
          let boxLook = 'border-[#767676] bg-white';
          let tick = '';
          if (isChosen) {
            newValue = undefined;
            boxLook = 'border-plate bg-plate';
            tick = '✓';
          }

          return (
            <li key={value}>
              <button
                type="button"
                aria-pressed={isChosen}
                onClick={() => onChange({ [name]: newValue })}
                className="flex w-full cursor-pointer items-center gap-2 text-left text-[12.5px] leading-[20px] hover:text-plate max-lg:min-h-11 max-lg:text-[15px]"
              >
                <span
                  aria-hidden="true"
                  className={`flex size-[13px] shrink-0 items-center justify-center rounded-[2px] border text-[10px] leading-none text-white ${boxLook}`}
                >
                  {tick}
                </span>
                <span className="min-w-0 flex-1 truncate">{carWord(value)}</span>
                <span className="rounded-full border border-line px-1.5 text-[11px] leading-[15px] text-muted">
                  {count}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {choices.length > SHOWN_AT_FIRST && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="site-link mt-2 cursor-pointer text-[12.5px] underline max-lg:min-h-11"
        >
          {moreText}
        </button>
      )}
    </>
  );
}

const SMALL_INPUT =
  'h-[30px] min-w-0 flex-1 border border-line bg-white px-1.5 text-[14px] placeholder:text-[#757575] max-lg:h-11 max-lg:text-[16px]';
const GO_BUTTON =
  'h-[30px] shrink-0 cursor-pointer rounded-r-[2px] bg-petrol px-2 text-[12px] text-white hover:bg-plate max-lg:h-11 max-lg:px-4 max-lg:text-[14px]';

// A number from the form, or undefined when the box is empty
function readNumber(data, name) {
  const value = data.get(name);
  if (value) {
    return value;
  }
  return undefined;
}

// The text for a box: what the filter holds now, or nothing
function readFilter(filters, name) {
  if (filters[name] === undefined || filters[name] === null) {
    return '';
  }
  return filters[name];
}

// names: the two filters, for example ['minPrice', 'maxPrice']
export function Range({ label, names, filters, onChange }) {
  const [minName, maxName] = names;

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onChange({
      [minName]: readNumber(data, minName),
      [maxName]: readNumber(data, maxName),
    });
  }

  // The key empties the boxes when the filters are cleared somewhere else.
  return (
    <form
      key={`${filters[minName]}-${filters[maxName]}`}
      onSubmit={handleSubmit}
      className="flex max-w-[260px] max-lg:max-w-none"
    >
      <input
        name={minName}
        type="number"
        min="0"
        aria-label={`${label}, from`}
        placeholder="From"
        defaultValue={readFilter(filters, minName)}
        className={`${SMALL_INPUT} border-r-0`}
      />
      <input
        name={maxName}
        type="number"
        min="0"
        aria-label={`${label}, to`}
        placeholder="To"
        defaultValue={readFilter(filters, maxName)}
        className={SMALL_INPUT}
      />
      <button type="submit" className={GO_BUTTON}>
        Go
      </button>
    </form>
  );
}

export function Keyword({ filters, onChange }) {
  function handleSubmit(event) {
    event.preventDefault();
    const keyword = new FormData(event.currentTarget).get('keyword').trim();

    let newKeyword;
    if (keyword) {
      newKeyword = keyword;
    }
    onChange({ keyword: newKeyword });
  }

  return (
    <form key={filters.keyword} onSubmit={handleSubmit} className="flex">
      <input
        name="keyword"
        type="search"
        aria-label="Search by keyword"
        placeholder="e.g. Honda Civic"
        maxLength={50}
        defaultValue={readFilter(filters, 'keyword')}
        className={SMALL_INPUT}
      />
      <button type="submit" className={GO_BUTTON}>
        Go
      </button>
    </form>
  );
}
