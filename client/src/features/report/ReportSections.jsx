import { INSPECTION_RESULT } from '@v360/shared/constants';
import { makeSections } from '@v360/shared/inspectionScore';
import {
  Armchair,
  CarFront,
  CircleDot,
  CircleGauge,
  ClipboardList,
  Cog,
  Disc3,
  Minus,
  Plus,
  ShieldPlus,
  Snowflake,
  Waypoints,
  Wrench,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { GroupTable } from './ReportTables.jsx';
import Switch from './Switch.jsx';

const { FAIR, POOR } = INSPECTION_RESULT;

// The start of a section's name chooses its icon.
const ICONS = [
  ['Body Frame', ShieldPlus],
  ['Engine', Wrench],
  ['Transmission', Cog],
  ['Brakes', Disc3],
  ['Suspension', Waypoints],
  ['Interior', Armchair],
  ['AC', Snowflake],
  ['Electrical', Zap],
  ['Exterior', CarFront],
  ['Tyres', CircleDot],
  ['Test Drive', CircleGauge],
];

const FILTERS = [
  { id: 'all', label: 'All Faults', shows: [FAIR, POOR] },
  { id: 'urgent', label: 'Urgent Faults', shows: [POOR] },
  { id: 'waiting', label: 'Non Urgent Faults', shows: [FAIR] },
];

function pickIcon(sectionName) {
  for (const [start, Icon] of ICONS) {
    if (sectionName.startsWith(start)) {
      return Icon;
    }
  }
  return ClipboardList;
}

// Every group goes into the column that is shorter so far, so both end at about the same height.
function splitInColumns(groups) {
  const columns = [
    { height: 0, groups: [] },
    { height: 0, groups: [] },
  ];

  for (const group of groups) {
    let column = columns[1];
    if (columns[0].height <= columns[1].height) {
      column = columns[0];
    }
    column.groups.push(group);
    column.height += group.results.length + 1;
  }
  return columns;
}

function Section({ section, photos, onOpenPhoto }) {
  const [isOpen, setIsOpen] = useState(true);
  const Icon = pickIcon(section.name);

  let Sign = Plus;
  let gridDisplay = 'hidden';
  if (isOpen) {
    Sign = Minus;
    gridDisplay = 'grid';
  }

  const columns = [];
  for (const column of splitInColumns(section.groups)) {
    if (column.groups.length > 0) {
      columns.push(column);
    }
  }

  return (
    <section className="mb-[14px]">
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          data-print-colours
          data-print-white
          className="flex min-h-[46px] w-full cursor-pointer items-center gap-4 bg-[#686868] px-[18px] text-left font-body text-[16px] font-normal text-white max-sm:gap-2.5 max-sm:px-3 print:min-h-7 print:text-[13px]"
        >
          <Icon aria-hidden="true" className="size-6 shrink-0 print:size-4" />
          <span className="flex-1">{section.name}</span>
          {section.percent !== null && (
            <span className="font-heading text-[18px] font-bold print:text-[13px]">
              {section.percent}%
            </span>
          )}
          <Sign
            aria-hidden="true"
            className="ml-4 size-4 max-sm:ml-1 print:hidden"
            strokeWidth={3}
          />
        </button>
      </h3>
      <div
        className={`grid-cols-2 items-start gap-3 max-sm:grid-cols-1 max-sm:gap-y-[14px] print:grid print:grid-cols-2 ${gridDisplay}`}
      >
        {columns.map((column) => (
          <div key={column.groups[0].name} className="min-w-0 space-y-[14px]">
            {column.groups.map((group) => (
              <GroupTable
                key={group.name}
                group={group}
                hasHeading={group.name !== '' && section.groupCount > 1}
                photos={photos}
                onOpenPhoto={onOpenPhoto}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

// How many checks show up under a filter
function countFaults(results, filter) {
  let count = 0;
  for (const item of results) {
    if (filter.shows.includes(item.result)) {
      count += 1;
    }
  }
  return count;
}

// The sections with only the checks that the filter shows. No filter shows everything.
function filterSections(results, filter) {
  const shownSections = [];

  // The percents come from the whole report, also when only the faults are shown.
  for (const section of makeSections(results)) {
    const shownGroups = [];
    for (const group of section.groups) {
      const shownResults = [];
      for (const item of group.results) {
        if (!filter || filter.shows.includes(item.result)) {
          shownResults.push(item);
        }
      }
      if (shownResults.length > 0) {
        shownGroups.push({ ...group, results: shownResults });
      }
    }

    if (shownGroups.length > 0) {
      shownSections.push({
        ...section,
        groupCount: section.groups.length,
        groups: shownGroups,
      });
    }
  }
  return shownSections;
}

export default function ReportSections({ results, photos, onOpenPhoto }) {
  const [filterId, setFilterId] = useState(null);
  const filter = FILTERS.find((one) => one.id === filterId);
  const sections = filterSections(results, filter);

  return (
    <div data-full-report>
      <div className="px-[18px] py-8 max-sm:px-4 print:hidden">
        <h2 className="site-heading">Report Filters</h2>
        <div className="mt-4 grid grid-cols-3 gap-2.5 max-sm:grid-cols-1">
          {FILTERS.map((one) => {
            // Switching a filter on turns the others off; switching it off shows everything.
            function switchFilter(isOn) {
              if (isOn) {
                setFilterId(one.id);
              } else {
                setFilterId(null);
              }
            }

            return (
              <Switch
                key={one.id}
                label={`${one.label} (${countFaults(results, one)})`}
                isOn={filterId === one.id}
                onChange={switchFilter}
                className="min-h-[56px] bg-white px-3.5 text-[15px]"
              />
            );
          })}
        </div>
      </div>

      {sections.map((section) => (
        <Section key={section.name} section={section} photos={photos} onOpenPhoto={onOpenPhoto} />
      ))}
      {sections.length === 0 && (
        <p role="status" className="mb-[14px] bg-white px-[18px] py-8 text-center">
          The inspector found no faults of this kind.
        </p>
      )}
    </div>
  );
}
