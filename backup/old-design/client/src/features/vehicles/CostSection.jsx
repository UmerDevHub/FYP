import { ACQUISITION_TYPE } from '@v360/shared/constants';
import { Wallet } from 'lucide-react';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { formatAmount } from '../../lib/format.js';
import { useAcquisitionCost } from './documentHooks.js';

// FR-AC-08: the purchase price and the repairs, added by the server. Only the manager sees it.
export default function CostSection({ vehicleId }) {
  const query = useAcquisitionCost(vehicleId);

  if (query.isPending) return <LoadingText>Loading the cost.</LoadingText>;
  // A car that is not approved yet has no cost: nothing to show.
  if (query.isError && query.error.status === 404) return null;
  if (query.isError) return <LoadError message={query.error.message} onRetry={query.refetch} />;

  const cost = query.data;
  const rows = [];
  if (cost.type === ACQUISITION_TYPE.PURCHASE) {
    rows.push(['Purchase price', formatAmount(cost.purchasePrice)]);
  } else {
    rows.push(['Consignment commission', `${Number(cost.commissionPercent)}%`]);
  }
  rows.push(['Repairs', formatAmount(cost.repairTotal)]);

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <h2 className="flex items-center gap-2 border-b border-line/70 pb-3 font-heading text-[16px] font-bold text-petrol">
        <Wallet aria-hidden="true" className="size-4 shrink-0 text-petrol" />
        <span>Acquisition cost</span>
      </h2>
      <dl className="mt-2 divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-6 py-3 text-[14.5px]">
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold text-ink">{value}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-6 pt-3 text-[16px] font-bold text-petrol">
          <dt>Total cost</dt>
          <dd>{formatAmount(cost.acquisitionCost)}</dd>
        </div>
      </dl>
    </section>
  );
}
