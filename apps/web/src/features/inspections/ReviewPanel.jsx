import { zodResolver } from '@hookform/resolvers/zod';
import { ACQUISITION_TYPE } from '@v360/shared/constants';
import { approveInspectionSchema } from '@v360/shared/schemas';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Field, Select } from '../../components/ui.jsx';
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
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="text-section">Your decision</h2>
      <form
        onSubmit={handleSubmit((form) => approve.mutate(form))}
        noValidate
        className="mt-4 flex max-w-md flex-col gap-4"
      >
        <Select
          label="How we get the car"
          options={ACQUISITION_OPTIONS}
          error={errors.acquisitionType?.message}
          {...register('acquisitionType')}
        />
        {acquisitionType === ACQUISITION_TYPE.PURCHASE && (
          <Field
            label="Purchase price in rupees"
            inputMode="numeric"
            error={errors.purchasePrice?.message}
            {...register('purchasePrice')}
          />
        )}
        {acquisitionType === ACQUISITION_TYPE.CONSIGNMENT && (
          <Field
            label="Commission in percent"
            inputMode="decimal"
            error={errors.commissionPercent?.message}
            {...register('commissionPercent')}
          />
        )}
        <Field
          label="Selling price in rupees"
          inputMode="numeric"
          error={errors.sellingPrice?.message}
          {...register('sellingPrice')}
        />
        <label className="flex min-h-target items-center gap-3 font-semibold">
          <input type="checkbox" className="size-6" {...register('needsRepairs')} />
          Needs repairs before sale
        </label>
        {approve.isError && (
          <p role="alert" className="font-semibold text-fail">
            {approve.error.message}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isBusy={approve.isPending}>
            {approveLabel}
          </Button>
          <Button variant="secondary" onClick={() => setOpenDialog('return')}>
            Return to the inspector
          </Button>
          <Button variant="secondary" onClick={() => setOpenDialog('reject')}>
            Reject the car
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
