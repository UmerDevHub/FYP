import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { carWord } from '../../lib/carOptions.js';

// One group of the filter list. A click on its name opens or closes it.
function Group({ title, isOpenAtFirst = true, children }) {
  const [isOpen, setIsOpen] = useState(isOpenAtFirst);
  const id = useId();
  return (
    <section className="border-b border-line last:border-b-0">
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={() => setIsOpen(!isOpen)}
          className={`flex min-h-[41px] w-full cursor-pointer items-center justify-between bg-[#fcfcfc] px-5 font-heading text-[13px] font-bold text-ink uppercase hover:text-plate max-lg:min-h-11 ${
            isOpen ? 'border-b border-line' : ''
          }`}
        >
          {title}
          <span
            aria-hidden="true"
            className={`border-x-4 border-t-[5px] border-x-transparent border-t-current ${isOpen ? '' : '-rotate-90'}`}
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

// Choices with a box in front and the number of cars behind. One choice per group: choosing
// another replaces it, and clicking the chosen one clears it.
function Choices({ name, choices, chosen, onChange }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? choices : choices.slice(0, SHOWN_AT_FIRST);

  return (
    <>
      <ul className="space-y-1">
        {shown.map(({ value, count }) => {
          const isChosen = String(chosen ?? '').toLowerCase() === String(value).toLowerCase();
          return (
            <li key={value}>
              <button
                type="button"
                aria-pressed={isChosen}
                onClick={() => onChange({ [name]: isChosen ? undefined : value })}
                className="flex w-full cursor-pointer items-center gap-2 text-left text-[12.5px] leading-[20px] hover:text-plate max-lg:min-h-11 max-lg:text-[15px]"
              >
                <span
                  aria-hidden="true"
                  className={`flex size-[13px] shrink-0 items-center justify-center rounded-[2px] border text-[10px] leading-none text-white ${
                    isChosen ? 'border-plate bg-plate' : 'border-[#767676] bg-white'
                  }`}
                >
                  {isChosen ? '✓' : ''}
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
          {showAll ? 'fewer choices' : 'more choices...'}
        </button>
      )}
    </>
  );
}

const SMALL_INPUT =
  'h-[30px] min-w-0 flex-1 border border-line bg-white px-1.5 text-[14px] placeholder:text-[#757575] max-lg:h-11 max-lg:text-[16px]';
const GO_BUTTON =
  'h-[30px] shrink-0 cursor-pointer rounded-r-[2px] bg-petrol px-2 text-[12px] text-white hover:bg-plate max-lg:h-11 max-lg:px-4 max-lg:text-[14px]';

// From and To with a Go button. names: the two filters, for example ['minPrice', 'maxPrice'].
function Range({ label, names, filters, onChange }) {
  const [minName, maxName] = names;

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onChange({
      [minName]: data.get(minName) || undefined,
      [maxName]: data.get(maxName) || undefined,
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
        defaultValue={filters[minName] ?? ''}
        className={`${SMALL_INPUT} border-r-0`}
      />
      <input
        name={maxName}
        type="number"
        min="0"
        aria-label={`${label}, to`}
        placeholder="To"
        defaultValue={filters[maxName] ?? ''}
        className={SMALL_INPUT}
      />
      <button type="submit" className={GO_BUTTON}>
        Go
      </button>
    </form>
  );
}

function Keyword({ filters, onChange }) {
  function handleSubmit(event) {
    event.preventDefault();
    const keyword = new FormData(event.currentTarget).get('keyword').trim();
    onChange({ keyword: keyword || undefined });
  }
  return (
    <form key={filters.keyword} onSubmit={handleSubmit} className="flex">
      <input
        name="keyword"
        type="search"
        aria-label="Search by keyword"
        placeholder="e.g. Honda Civic"
        maxLength={50}
        defaultValue={filters.keyword ?? ''}
        className={SMALL_INPUT}
      />
      <button type="submit" className={GO_BUTTON}>
        Go
      </button>
    </form>
  );
}

// "Show results by": every filter of the car list. onChange gets only what changed.
export default function FilterSidebar({ filters, facets, onChange, onClear, activeCount }) {
  const [isOpen, setIsOpen] = useState(false);
  const models = facets?.model.filter(
    (model) => !filters.make || model.make.toLowerCase() === filters.make.toLowerCase(),
  );
  const choices = (title, name, values, isOpenAtFirst) =>
    values?.length > 0 && (
      <Group title={title} isOpenAtFirst={isOpenAtFirst}>
        <Choices name={name} choices={values} chosen={filters[name]} onChange={onChange} />
      </Group>
    );

  return (
    <aside aria-label="Filters" className="self-start border border-line bg-white">
      <h2 className="flex min-h-[40px] items-center justify-between bg-plate px-5 font-heading text-[13px] text-white uppercase">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="flex min-h-12 flex-1 cursor-pointer items-center gap-2 uppercase lg:hidden"
        >
          Filters {activeCount > 0 && `(${activeCount})`}
          <ChevronDown aria-hidden="true" className={`size-4 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        <span className="max-lg:hidden">Show results by:</span>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer font-body text-[12px] font-normal normal-case underline max-lg:min-h-12 max-lg:text-[14px]"
          >
            Clear all
          </button>
        )}
      </h2>

      <div className={isOpen ? '' : 'max-lg:hidden'}>
        <Group title="Search by keyword">
          <Keyword filters={filters} onChange={onChange} />
        </Group>
        {choices('City', 'city', facets?.city)}
        <Group title="Make">
          <Choices
            name="make"
            choices={facets?.make ?? []}
            chosen={filters.make}
            // A model of another make would leave an empty list.
            onChange={(change) => onChange({ ...change, model: undefined })}
          />
        </Group>
        {choices('Model', 'model', models)}
        <Group title="Price range">
          <Range
            label="Price in rupees"
            names={['minPrice', 'maxPrice']}
            filters={filters}
            onChange={onChange}
          />
        </Group>
        <Group title="Year">
          <Range
            label="Year"
            names={['yearFrom', 'yearTo']}
            filters={filters}
            onChange={onChange}
          />
        </Group>
        <Group title="Mileage (km)">
          <Range
            label="Mileage"
            names={['minMileage', 'maxMileage']}
            filters={filters}
            onChange={onChange}
          />
        </Group>
        {choices('Transmission', 'transmission', facets?.transmission)}
        {choices('Body type', 'bodyType', facets?.bodyType, false)}
        {choices('Color', 'colour', facets?.colour, false)}
        {choices('Engine type', 'fuel', facets?.fuelType, false)}
        <Group title="Engine capacity (cc)" isOpenAtFirst={false}>
          <Range
            label="Engine capacity"
            names={['minEngine', 'maxEngine']}
            filters={filters}
            onChange={onChange}
          />
        </Group>
      </div>
    </aside>
  );
}
