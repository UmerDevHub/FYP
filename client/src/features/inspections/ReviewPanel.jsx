import { zodResolver } from '@hookform/resolvers/zod';
import { ACQUISITION_TYPE } from '@v360/shared/constants';
import {
  approveExistingStockInspectionSchema,
  approveInspectionSchema,
} from '@v360/shared/schemas';
import { ClipboardTextIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormError } from '../../components/staff/FormParts.jsx';
import Section from '../../components/staff/Section.jsx';
import { Button, Field } from '../../components/ui.jsx';
import DecisionDialog from './DecisionDialog.jsx';
import { useDecideInspection } from './inspectionHooks.js';

const ACQUISITION_OPTIONS = [
  { value: ACQUISITION_TYPE.PURCHASE, label: 'Purchase: we buy the car' },
  { value: ACQUISITION_TYPE.CONSIGNMENT, label: 'Consignment: we sell it for the owner' },
];

export default function ReviewPanel({ inspection, onMessage }) {
  const [decision, setDecision] = useState(null);

  // Existing stock has its acquisition already, so only the selling price is asked.
  const isExistingStock = Boolean(inspection.isExistingStock);
  let formSchema = approveInspectionSchema;
  let decisionName = 'approve';
  let defaultValues = { acquisitionType: ACQUISITION_TYPE.PURCHASE, needsRepairs: false };
  if (isExistingStock) {
    formSchema = approveExistingStockInspectionSchema;
    decisionName = 'approve-existing-stock';
    defaultValues = { needsRepairs: false };
  }

  const approve = useDecideInspection(inspection.id, decisionName);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });
  const acquisitionType = watch('acquisitionType');
  const approveLabel = watch('needsRepairs') ? 'Approve and send to repairs' : 'Approve and list';

  function sendForm(form) {
    approve.mutate(form, {
      onSuccess: () =>
        onMessage(
          form.needsRepairs
            ? 'Approved. The car is in repair now.'
            : 'Approved. The car is listed for sale.',
        ),
    });
  }

  return (
    <Section title="Your decision" Icon={ClipboardTextIcon} tone="brand">
      <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
        {!isExistingStock && (
          <fieldset>
            <legend className="text-(length:--ws-note) font-medium text-petrol">
              How we get the car
            </legend>
            {ACQUISITION_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex min-h-target cursor-pointer items-center gap-2.5"
              >
                <input
                  type="radio"
                  value={option.value}
                  className="size-4"
                  {...register('acquisitionType')}
                />
                {option.label}
              </label>
            ))}
            {errors.acquisitionType && (
              <p className="text-(length:--ws-note) text-fail">{errors.acquisitionType.message}</p>
            )}
          </fieldset>
        )}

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
        <label className="flex min-h-target cursor-pointer items-center gap-2.5">
          <input type="checkbox" className="size-4" {...register('needsRepairs')} />
          Needs repairs before sale
        </label>
        <FormError error={approve.error} />
        <div className="flex flex-col gap-2">
          <Button type="submit" variant="accent" isBusy={approve.isPending}>
            {approve.isPending ? 'Approving…' : approveLabel}
          </Button>
          <Button variant="secondary" onClick={() => setDecision('return')}>
            Return to the inspector
          </Button>
          <Button variant="secondary" onClick={() => setDecision('reject')} className="text-fail!">
            Reject the car
          </Button>
        </div>
      </form>
      {decision && (
        <DecisionDialog
          inspectionId={inspection.id}
          decision={decision}
          onDone={onMessage}
          onClose={() => setDecision(null)}
        />
      )}
    </Section>
  );
}
