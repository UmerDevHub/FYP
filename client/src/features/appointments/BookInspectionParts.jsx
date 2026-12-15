import { INSPECTION_POINTS } from '@v360/shared/inspectionChecklist';
import { CircleCheck, ClipboardList } from 'lucide-react';
import { useFreeSlots } from './appointmentHooks.js';
import { SlotButtons } from './SlotPicker.jsx';

// Where the grey ticks stand around the car, in percent of the picture.
const TICKS = [
  [50, 8],
  [18, 20],
  [82, 20],
  [10, 50],
  [90, 50],
  [22, 84],
  [50, 88],
  [78, 84],
];

const REASONS = [`${INSPECTION_POINTS} Checkpoints`, 'Detailed Report', 'Print or Download'];

function FilledCar({ className }) {
  return (
    <svg viewBox="0 0 100 72" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M10 26 18 8c2-5 6-8 12-8h38c6 0 10 3 12 8l8 18c8 2 12 7 12 15v13H22v15a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V56c-3-2-4-5-4-9v-6c0-8 3-13 10-15Z"
      />
      <path fill="#fff" d="M19 25 25 11c1-3 3-4 6-4h36c3 0 5 1 6 4l6 14z" />
      <circle cx="16" cy="41" r="6" fill="#fff" />
      <path stroke="#fff" strokeWidth="4" d="M31 38h34M31 45h34" />
    </svg>
  );
}

export function ReasonsPanel() {
  return (
    <aside className="border-l border-line pl-8 text-center max-md:hidden">
      <div aria-hidden="true" className="relative mx-auto h-[165px] w-[205px]">
        {TICKS.map(([left, top]) => (
          <CircleCheck
            key={`${left}-${top}`}
            className="absolute size-6 -translate-1/2 text-[#d6d6d6]"
            style={{ left: `${left}%`, top: `${top}%` }}
          />
        ))}
        <FilledCar className="absolute top-[46px] left-[50px] h-[72px] w-[100px] text-petrol" />
        <span className="absolute top-[76px] left-[118px] flex size-[52px] items-center justify-center rounded-full border-2 border-white bg-plate text-white">
          <ClipboardList className="size-7" strokeWidth={1.75} />
        </span>
      </div>
      <p className="mt-2 font-heading text-[15px] leading-[21px] font-bold">
        Let AK Motors Inspection Help You Know Your Car
      </p>
      <ul className="mx-auto mt-4 w-fit space-y-2 text-left text-[16px]">
        {REASONS.map((reason) => (
          <li key={reason} className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className="border-y-[5px] border-l-[6px] border-y-transparent border-l-petrol"
            />
            {reason}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function SlotRow({ date, branchId, chosenSlot, onChoose, error }) {
  let slotBranchId;
  if (branchId) {
    slotBranchId = branchId;
  }
  const slots = useFreeSlots(date, { branchId: slotBranchId });

  return (
    <div className="grid gap-x-5 gap-y-1.5 sm:grid-cols-[212px_1fr]">
      <p id="slot-label" className="text-[16px] sm:pt-3 sm:text-right">
        Time
        <span aria-hidden="true" className="text-fail">
          {' '}
          *
        </span>
      </p>
      <div role="group" aria-labelledby="slot-label" className="min-w-0">
        {(!date || !branchId) && (
          <p className="text-muted sm:pt-3.5">Choose a branch and a date to see the free times.</p>
        )}
        {date && branchId && slots.isPending && <p className="sm:pt-3.5">Loading the times…</p>}
        {slots.isError && (
          <p role="alert" className="text-fail sm:pt-3.5">
            {slots.error.message}
          </p>
        )}
        {slots.isSuccess && (
          <SlotButtons slots={slots.data} chosenSlot={chosenSlot} onChoose={onChoose} />
        )}
        {error && <p className="mt-1 text-[12.5px] text-fail">{error}</p>}
      </div>
    </div>
  );
}
