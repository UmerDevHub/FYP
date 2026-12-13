import { ACQUISITION_TYPE } from '@v360/shared/constants';

export function getAcquisitionTerms(form) {
  if (form.acquisitionType === ACQUISITION_TYPE.PURCHASE) {
    return { purchasePrice: form.purchasePrice, commissionPercent: null };
  }

  return { purchasePrice: null, commissionPercent: form.commissionPercent };
}
