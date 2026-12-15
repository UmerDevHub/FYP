import { ACQUISITION_TYPE } from '@v360/shared/constants';
import { HandCoinsIcon } from '@phosphor-icons/react';
import { Field, Select } from '../../components/ui.jsx';
import FormSection from './FormSection.jsx';

const TYPE_OPTIONS = [
  { value: '', label: 'Choose purchase or consignment' },
  { value: ACQUISITION_TYPE.PURCHASE, label: 'Purchase' },
  { value: ACQUISITION_TYPE.CONSIGNMENT, label: 'Consignment' },
];

export default function AcquisitionSection({ register, errors, acquisitionType }) {
  return (
    <FormSection title="Arrival and acquisition" Icon={HandCoinsIcon}>
      <Field
        label="Date the vehicle arrived"
        type="date"
        error={errors.arrivedOn?.message}
        {...register('arrivedOn')}
      />
      <Select
        label="How did we get the vehicle?"
        options={TYPE_OPTIONS}
        error={errors.acquisitionType?.message}
        {...register('acquisitionType')}
      />
      {acquisitionType === ACQUISITION_TYPE.PURCHASE && (
        <Field
          label="Purchase price in rupees"
          inputMode="numeric"
          placeholder="e.g. 2400000"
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
    </FormSection>
  );
}
