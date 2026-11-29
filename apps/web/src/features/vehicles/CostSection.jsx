import { ACQUISITION_TYPE } from '@v360/shared/constants';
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
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="text-section">Acquisition cost</h2>
      <dl className="mt-4 max-w-md divide-y divide-line border-y border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 py-2">
            <dt className="text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-6 py-2 font-bold">
          <dt>Total cost</dt>
          <dd>{formatAmount(cost.acquisitionCost)}</dd>
        </div>
      </dl>
    </section>
  );
}
