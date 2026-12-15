import { useSearchParams } from 'react-router';
import { TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import { vehicleName } from '../vehicles/stock.js';
import ArrivalForm from './ArrivalForm.jsx';
import { useSellRequest } from './staffHooks.js';

const BACK = { to: '/staff/sell-requests', label: 'Sell requests' };

export default function ArrivalPage() {
  const [searchParams] = useSearchParams();
  const sellRequestId = searchParams.get('sellRequestId');
  const sellRequest = useSellRequest(sellRequestId);
  const request = sellRequest.data;

  if (!sellRequestId) {
    return (
      <div>
        <title>Record a walk-in | AK Motors</title>
        <PageHeader
          title="Record a walk-in"
          text="A vehicle that arrives without a sell request. It waits for an inspection next."
        />
        <ArrivalForm key="walk-in" startValues={{}} />
      </div>
    );
  }

  return (
    <div>
      <title>Record arrival | AK Motors</title>
      <PageHeader
        title="Record arrival"
        back={BACK}
        text={
          request &&
          `${request.customerName} brings the ${vehicleName(request)}. Check the details against the car and its papers.`
        }
      />
      {!request && (
        <div className="ws-card">
          {sellRequest.isError ? (
            <TableError message={sellRequest.error.message} onRetry={sellRequest.refetch} />
          ) : (
            <TableSkeleton label="Loading the sell request." />
          )}
        </div>
      )}
      {request && (
        <ArrivalForm
          key={request.id}
          sellRequestId={Number(sellRequestId)}
          startValues={{
            make: request.make,
            model: request.model,
            year: String(request.year),
            mileageKm: String(request.mileageKm),
          }}
        />
      )}
    </div>
  );
}
