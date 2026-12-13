import { AlertCircle } from 'lucide-react';
import { Field } from '../../components/ui.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { useFreeSlots } from './appointmentHooks.js';

// Today in Pakistan time, as the date box wants it (2026-12-09).
export function getToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date());
}

export function SlotButtons({ slots, chosenSlot, onChoose }) {
  return (
    <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
      {slots.map((slot) => {
        const isChosen = chosenSlot === slot.time;
        let classes = 'border-line bg-white text-ink hover:border-petrol/50';
        if (isChosen) classes = 'border-petrol bg-petrol text-paper';
        if (slot.isTaken)
          classes = 'cursor-not-allowed border-line bg-paper text-muted line-through';
        return (
          <button
            key={slot.time}
            type="button"
            disabled={slot.isTaken}
            aria-pressed={isChosen}
            onClick={() => onChoose(slot.time)}
            className={`min-h-target rounded-xl border px-2 text-[14px] font-semibold in-[.site]:rounded-[3px] in-[.site]:font-normal transition-colors ${classes}`}
          >
            {slot.time}
          </button>
        );
      })}
    </div>
  );
}

// FR-CUS-08 and FR-CUS-09: the date and the time slot. A slot that is taken or has passed cannot be
// chosen. It is used inside a react-hook-form form: the form keeps date and slot.
export default function SlotPicker({
  form,
  vehicleId,
  branchId,
  className = 'flex flex-col gap-3',
}) {
  const { register, watch, setValue, formState } = form;
  const date = watch('date');
  const chosenSlot = watch('slot');
  const slots = useFreeSlots(date, { vehicleId, branchId });

  function chooseSlot(time) {
    setValue('slot', time, { shouldValidate: true });
  }

  return (
    <div className={className}>
      <Field
        label="Date"
        type="date"
        min={getToday()}
        error={formState.errors.date?.message}
        {...register('date')}
      />
      <input type="hidden" {...register('slot')} />

      <fieldset>
        <legend className="text-[13px] font-semibold text-petrol">Time slot</legend>
        {!date && (
          <p className="mt-1 text-[13px] text-muted">Choose a date to see the free slots.</p>
        )}
        {date && slots.isPending && <LoadingText>Loading the slots.</LoadingText>}
        {slots.isError && (
          <p
            role="alert"
            className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
            <span>{slots.error.message}</span>
          </p>
        )}
        {slots.isSuccess && (
          <SlotButtons slots={slots.data} chosenSlot={chosenSlot} onChoose={chooseSlot} />
        )}
        {formState.errors.slot?.message && (
          <p className="mt-1 text-[12px] font-semibold text-fail">
            {formState.errors.slot.message}
          </p>
        )}
      </fieldset>
    </div>
  );
}
