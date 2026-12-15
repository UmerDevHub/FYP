import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Choices, Group, Keyword, Range } from './FilterParts.jsx';

// onChange gets only what changed
export default function FilterSidebar({ filters, facets, onChange, onClear, activeCount }) {
  const [isOpen, setIsOpen] = useState(false);

  let facetData = {
    city: [],
    make: [],
    model: [],
    transmission: [],
    bodyType: [],
    colour: [],
    fuelType: [],
  };
  if (facets) {
    facetData = facets;
  }

  // Only the models of the chosen make
  const models = [];
  for (const model of facetData.model) {
    if (!filters.make || model.make.toLowerCase() === filters.make.toLowerCase()) {
      models.push(model);
    }
  }

  function renderChoices(title, name, values, isOpenAtFirst) {
    if (values.length === 0) return null;
    return (
      <Group title={title} isOpenAtFirst={isOpenAtFirst}>
        <Choices name={name} choices={values} chosen={filters[name]} onChange={onChange} />
      </Group>
    );
  }

  // A model of another make would leave an empty list, so choosing a make clears the model.
  function changeMake(change) {
    onChange({ ...change, model: undefined });
  }

  let filtersTitleArrow = '';
  let filtersBodyClass = 'max-lg:hidden';
  if (isOpen) {
    filtersTitleArrow = 'rotate-180';
    filtersBodyClass = '';
  }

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
          <ChevronDown aria-hidden="true" className={`size-4 ${filtersTitleArrow}`} />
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

      <div className={filtersBodyClass}>
        <Group title="Search by keyword">
          <Keyword filters={filters} onChange={onChange} />
        </Group>
        {renderChoices('City', 'city', facetData.city)}
        <Group title="Make">
          <Choices
            name="make"
            choices={facetData.make}
            chosen={filters.make}
            onChange={changeMake}
          />
        </Group>
        {renderChoices('Model', 'model', models)}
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
        {renderChoices('Transmission', 'transmission', facetData.transmission)}
        {renderChoices('Body type', 'bodyType', facetData.bodyType, false)}
        {renderChoices('Color', 'colour', facetData.colour, false)}
        {renderChoices('Engine type', 'fuel', facetData.fuelType, false)}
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
