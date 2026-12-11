import { zodResolver } from '@hookform/resolvers/zod';
import { ACQUISITION_TYPE } from '@v360/shared/constants';
import { approveInspectionSchema } from '@v360/shared/schemas';
import { AlertCircle, Ban, Check, ShieldCheck, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Field } from '../../components/ui.jsx';
import DecisionDialog from './DecisionDialog.jsx';
import { useDecideInspection } from './inspectionHooks.js';

const ACQUISITION_OPTIONS = [
  { value: ACQUISITION_TYPE.PURCHASE, label: 'Purchase: we buy the car' },
  { value: ACQUISITION_TYPE.CONSIGNMENT, label: 'Consignment: we sell it for the owner' },
];

// FR-BM-02 and FR-BM-03: the manager approves with the terms and the selling price, or opens the
// dialog to return the inspection or reject the car.
export default function ReviewPanel({ inspection }) {
  const [openDialog, setOpenDialog] = useState(null);
  const approve = useDecideInspection(inspection.id, 'approve');
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(approveInspectionSchema),
    defaultValues: { acquisitionType: ACQUISITION_TYPE.PURCHASE, needsRepairs: false },
  });
  const acquisitionType = watch('acquisitionType');
  const needsRepairs = watch('needsRepairs');

  let approveLabel = 'Approve and list';
  if (needsRepairs) {
    approveLabel = 'Approve and send to repairs';
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
      <div className="flex items-center gap-2 bg-petrol px-5 py-3.5 text-paper">
        <ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-orange-400" />
        <h2 className="font-heading text-[16px] font-bold text-paper">Your decision</h2>
      </div>
      <form
        onSubmit={handleSubmit((form) => approve.mutate(form))}
        noValidate
        className="flex flex-col gap-4 p-5"
      >
        <fieldset className="flex flex-col gap-2">
          <legend className="text-[13px] font-semibold text-petrol">How we get the car</legend>
          <div className="mt-1 flex flex-col gap-2">
            {ACQUISITION_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                  acquisitionType === option.value
                    ? 'border-petrol bg-petrol-tint/50 font-semibold text-petrol'
                    : 'border-line bg-white text-ink hover:bg-paper'
                }`}
              >
                <input
                  type="radio"
                  value={option.value}
                  className="size-4 accent-petrol"
                  {...register('acquisitionType')}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          {errors.acquisitionType?.message && (
            <p className="text-[12px] font-semibold text-fail">{errors.acquisitionType.message}</p>
          )}
        </fieldset>

        {acquisitionType === ACQUISITION_TYPE.PURCHASE && (
          <Field
            label="Purchase price in rupees"
            inputMode="numeric"
            placeholder="e.g. 750000"
            error={errors.purchasePrice?.message}
            {...register('purchasePrice')}
          />
        )}
        {acquisitionType === ACQUISITION_TYPE.CONSIGNMENT && (
          <Field
            label="Commission in percent"
            inputMode="decimal"
            placeholder="e.g. 5"
            error={errors.commissionPercent?.message}
            {...register('commissionPercent')}
          />
        )}
        <Field
          label="Selling price in rupees"
          inputMode="numeric"
          placeholder="e.g. 850000"
          error={errors.sellingPrice?.message}
          {...register('sellingPrice')}
        />
        <label className="flex min-h-target cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-paper/45 px-3 py-2 text-[13.5px] font-semibold text-ink">
          <input type="checkbox" className="size-4 accent-petrol" {...register('needsRepairs')} />
          <span>Needs repairs before sale</span>
        </label>
        {approve.isError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{approve.error.message}</span>
          </div>
        )}
        <div className="flex flex-col gap-2.5 pt-1">
          <Button type="submit" variant="accent" isBusy={approve.isPending} className="w-full">
            <Check aria-hidden="true" className="size-4 shrink-0" />
            <span>{approve.isPending ? 'Processing…' : approveLabel}</span>
          </Button>
          <Button variant="secondary" onClick={() => setOpenDialog('return')} className="w-full">
            <Undo2 aria-hidden="true" className="size-4 shrink-0" />
            <span>Return to the inspector</span>
          </Button>
          <Button
            variant="secondary"
            onClick={() => setOpenDialog('reject')}
            className="w-full border-fail/35 text-fail hover:bg-fail/10"
          >
            <Ban aria-hidden="true" className="size-4 shrink-0" />
            <span>Reject the car</span>
          </Button>
        </div>
      </form>
      <DecisionDialog
        inspectionId={inspection.id}
        decision="return"
        title="Return this inspection?"
        hint="The inspector sees these remarks and can change the inspection."
        buttonLabel="Return inspection"
        isOpen={openDialog === 'return'}
        onClose={() => setOpenDialog(null)}
      />
      <DecisionDialog
        inspectionId={inspection.id}
        decision="reject"
        title="Reject this car?"
        hint="Write why the car is refused. This cannot be undone."
        buttonLabel="Reject car"
        isOpen={openDialog === 'reject'}
        onClose={() => setOpenDialog(null)}
      />
    </section>
  );
}
