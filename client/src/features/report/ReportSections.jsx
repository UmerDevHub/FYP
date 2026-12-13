import { INSPECTION_RESULT } from '@v360/shared/constants';
import { describeResult, makeSections } from '@v360/shared/inspectionScore';
import {
  Armchair,
  CarFront,
  CircleDot,
  CircleGauge,
  ClipboardList,
  Disc3,
  Image,
  Minus,
  Plus,
  ShieldPlus,
  Snowflake,
  Waypoints,
  Wrench,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import Switch from './Switch.jsx';

const { GOOD, FAIR, POOR } = INSPECTION_RESULT;

// The start of a section's name chooses its icon.
const ICONS = [
  ['Body Frame', ShieldPlus],
  ['Engine', Wrench],
  ['Brakes', Disc3],
  ['Suspension', Waypoints],
  ['Interior', Armchair],
  ['AC', Snowflake],
  ['Electrical', Zap],
  ['Exterior', CarFront],
  ['Tyres', CircleDot],
  ['Test Drive', CircleGauge],
];

// Green for a good answer, orange for a fault that can wait, red for an urgent one.
const CELLS = {
  [GOOD]: 'bg-[#eafdf1]',
  [FAIR]: 'bg-[#ffe3c8]',
  [POOR]: 'bg-[#ffd9d9]',
};

const FILTERS = [
  { id: 'all', label: 'All Faults', shows: [FAIR, POOR] },
  { id: 'urgent', label: 'Urgent Faults', shows: [POOR] },
  { id: 'waiting', label: 'Non Urgent Faults', shows: [FAIR] },
];

// A photo belongs to a check when its caption has the name of the check in it.
function findPhotoPlace(photos, checkName) {
  const name = checkName.toLowerCase();
  return photos.findIndex((photo) => photo.caption?.toLowerCase().includes(name));
}

function CheckRow({ item, photos, onOpenPhoto }) {
  const photoPlace = findPhotoPlace(photos, item.name);
  return (
    <tr className="break-inside-avoid border-t border-[#ebebeb] first:border-t-0">
      <th
        scope="row"
        className="bg-white px-[18px] py-2 text-left align-middle font-normal max-sm:px-3 print:py-1"
      >
        {item.name}
        {item.remarks && (
          <span className="mt-0.5 block text-[13px] text-muted print:text-[10px]">
            {item.remarks}
          </span>
        )}
        {photoPlace >= 0 && (
          <button
            type="button"
            onClick={() => onOpenPhoto(photoPlace)}
            aria-label={`View image: ${item.name}`}
            className="mt-1 flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[3px] border border-line bg-white px-2 text-[13px] text-plate hover:border-plate max-sm:min-h-11 print:hidden"
          >
            <Image aria-hidden="true" className="size-3.5" />
            View Image
          </button>
        )}
      </th>
      <td
        data-print-colours
        className={`border-l border-dashed border-[#bdbdbd] px-[18px] py-[11px] align-middle font-heading text-[14px] font-bold max-sm:px-3 print:py-1 print:text-[11px] ${
          CELLS[item.result] ?? 'bg-[#f4f4f4] text-muted'
        }`}
      >
        {describeResult(item)}
      </td>
    </tr>
  );
}

function GroupTable({ group, hasHeading, photos, onOpenPhoto }) {
  return (
    <div className="shadow-[0_0_4px_rgb(0_0_0/0.12)] print:shadow-none">
      {hasHeading && (
        <h4
          data-print-colours
          className="border-b border-line bg-[#efefef] px-[18px] py-3 font-heading text-[15px] font-bold text-ink max-sm:px-3 print:py-1.5 print:text-[12px]"
        >
          {group.name}
        </h4>
      )}
      <table className="w-full table-fixed text-[15px] print:text-[11px]">
        <thead className="sr-only">
          <tr>
            <th scope="col" className="w-3/5">
              Check
            </th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          {group.results.map((item) => (
            <CheckRow key={item.id} item={item} photos={photos} onOpenPhoto={onOpenPhoto} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Every group goes into the column that is shorter so far, so both end at about the same height.
function splitInColumns(groups) {
  const columns = [
    { height: 0, groups: [] },
    { height: 0, groups: [] },
  ];
  for (const group of groups) {
    const column = columns[0].height <= columns[1].height ? columns[0] : columns[1];
    column.groups.push(group);
    column.height += group.results.length + 1;
  }
  return columns;
}

function Section({ section, photos, onOpenPhoto }) {
  const [isOpen, setIsOpen] = useState(true);
  const Icon = ICONS.find(([start]) => section.name.startsWith(start))?.[1] ?? ClipboardList;
  const Sign = isOpen ? Minus : Plus;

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
        className={`grid-cols-2 items-start gap-3 max-sm:grid-cols-1 max-sm:gap-y-[14px] print:grid print:grid-cols-2 ${
          isOpen ? 'grid' : 'hidden'
        }`}
      >
        {splitInColumns(section.groups)
          .filter((column) => column.groups.length > 0)
          .map((column) => (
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

// Every check of the report, with the switches that leave only the faults.
export default function ReportSections({ results, photos, onOpenPhoto }) {
  const [filterId, setFilterId] = useState(null);
  const filter = FILTERS.find((one) => one.id === filterId);

  // The percents come from the whole report, also when only the faults are shown.
  const sections = makeSections(results)
    .map((section) => ({
      ...section,
      groupCount: section.groups.length,
      groups: section.groups
        .map((group) => ({
          ...group,
          results: group.results.filter((item) => !filter || filter.shows.includes(item.result)),
        }))
        .filter((group) => group.results.length > 0),
    }))
    .filter((section) => section.groups.length > 0);

  return (
    <div data-full-report>
      <div className="px-[18px] py-8 max-sm:px-4 print:hidden">
        <h2 className="site-heading">Report Filters</h2>
        <div className="mt-4 grid grid-cols-3 gap-2.5 max-sm:grid-cols-1">
          {FILTERS.map((one) => {
            const count = results.filter((item) => one.shows.includes(item.result)).length;
            return (
              <Switch
                key={one.id}
                label={`${one.label} (${count})`}
                isOn={filterId === one.id}
                onChange={(isOn) => setFilterId(isOn ? one.id : null)}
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
