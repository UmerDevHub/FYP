import { ROLE, SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Toast } from '../../components/feedback.jsx';
import { MainCell } from '../../components/staff/DataTable.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import StatusList, { ALL_VIEW } from '../../components/staff/StatusList.jsx';
import { SellRequestStatusBadge } from '../../components/statusBadges.jsx';
import { formatMileage, formatPrice } from '../../lib/format.js';
import { shortDate } from '../../lib/shortFormat.js';
import { vehicleName } from '../vehicles/stock.js';
import RejectSellRequest from './RejectSellRequest.jsx';
import { useAcceptSellRequest, useBranchSellRequests } from './staffHooks.js';

const { PENDING, ACCEPTED, COMPLETED, REJECTED } = SELL_REQUEST_STATUS;

const VIEWS = [
  { id: PENDING, label: 'Pending', statuses: [PENDING] },
  { id: ACCEPTED, label: 'Accepted', statuses: [ACCEPTED] },
  { id: COMPLETED, label: 'Car arrived', statuses: [COMPLETED] },
  { id: REJECTED, label: 'Not accepted', statuses: [REJECTED] },
  ALL_VIEW,
];

const SEARCH = {
  label: 'Search sell requests',
  placeholder: 'Car, customer or phone',
  read: (item) => `${vehicleName(item)} ${item.customerName} ${item.customerPhone}`,
};

const SORT_BY = {
  car: (item) => `${item.make} ${item.model} ${item.year}`,
  customer: (item) => item.customerName,
  price: (item) => Number(item.expectedPrice),
  sent: (item) => item.createdAt,
  status: (item) => item.status,
};

const COLUMNS = [
  {
    key: 'car',
    label: 'Car',
    isMain: true,
    canSort: true,
    render: (item) => (
      <MainCell detail={formatMileage(item.mileageKm)}>
        <span className="font-medium">{vehicleName(item)}</span>
      </MainCell>
    ),
  },
  {
    key: 'customer',
    label: 'Customer',
    canSort: true,
    render: (item) => <MainCell detail={item.customerPhone}>{item.customerName}</MainCell>,
  },
  {
    key: 'price',
    label: 'Asking price',
    isNumber: true,
    canSort: true,
    render: (item) => formatPrice(item.expectedPrice),
  },
  {
    key: 'note',
    label: 'Description',
    isBlank: (item) => !item.description,
    render: (item) => (
      <span className="block max-w-xs text-(length:--ws-note) text-muted">
        {item.description || '–'}
      </span>
    ),
  },
  { key: 'sent', label: 'Sent', canSort: true, render: (item) => shortDate(item.createdAt) },
  {
    key: 'status',
    label: 'Status',
    canSort: true,
    render: (item) => <SellRequestStatusBadge status={item.status} />,
  },
];

export default function SellRequestsPage() {
  const { user } = useAuth();
  const sellRequests = useBranchSellRequests();
  const acceptRequest = useAcceptSellRequest();
  const [rejected, setRejected] = useState(null);
  // The arrival form sends a message here after the car is recorded.
  const location = useLocation();
  const [message, setMessage] = useState(location.state?.message);
  const isManager = user.role === ROLE.BRANCH_MANAGER;

  function accept(item) {
    acceptRequest.mutate(
      { id: item.id },
      { onSuccess: () => setMessage(`Accepted: ${vehicleName(item)}. The customer is told.`) },
    );
  }

  function renderActions(item) {
    if (isManager && item.status === PENDING) {
      const isThisOne = acceptRequest.variables?.id === item.id;
      return (
        <>
          <span className="inline-flex gap-2">
            <button
              type="button"
              aria-label={`Accept ${vehicleName(item)}`}
              disabled={acceptRequest.isPending}
              onClick={() => accept(item)}
              className="ws-button"
            >
              {acceptRequest.isPending && isThisOne ? 'Accepting…' : 'Accept'}
            </button>
            <button
              type="button"
              aria-label={`Reject ${vehicleName(item)}`}
              disabled={acceptRequest.isPending}
              onClick={() => setRejected(item)}
              className="ws-button"
            >
              Reject
            </button>
          </span>
          {acceptRequest.isError && isThisOne && (
            <span
              role="alert"
              className="mt-1 block text-(length:--ws-note) whitespace-normal text-fail"
            >
              {acceptRequest.error.message}
            </span>
          )}
        </>
      );
    }
    if (!isManager && item.status === ACCEPTED) {
      return (
        <Link
          to={`/staff/arrivals/new?sellRequestId=${item.id}`}
          aria-label={`Record the arrival of ${vehicleName(item)}`}
          className="ws-button"
        >
          Record arrival
        </Link>
      );
    }
    return null;
  }

  const waitsFor = isManager ? PENDING : ACCEPTED;
  const columns = [
    ...COLUMNS,
    {
      key: 'actions',
      label: 'Actions',
      isActions: true,
      isBlank: (item) => item.status !== waitsFor,
      render: renderActions,
    },
  ];

  return (
    <div>
      <title>Sell requests | AK Motors</title>
      <PageHeader
        title="Sell requests"
        text={
          isManager
            ? 'Cars that customers offer to your branch. You accept or reject the pending ones.'
            : 'Cars that customers offer to your branch. Record the arrival of an accepted one.'
        }
      />
      <StatusList
        query={sellRequests}
        views={VIEWS}
        defaultView={waitsFor}
        search={SEARCH}
        columns={columns}
        sortBy={SORT_BY}
        defaultSort={{ key: 'sent', isDown: true }}
        noun={['sell request', 'sell requests']}
        caption="Sell requests of your branch"
        emptyMessages={{
          [PENDING]: 'No sell request is waiting for a decision.',
          [ACCEPTED]: 'No accepted car is on its way.',
        }}
      />
      {rejected && (
        <RejectSellRequest
          sellRequest={rejected}
          onClose={() => setRejected(null)}
          onDone={() => {
            setRejected(null);
            setMessage('Sell request rejected. The customer is told.');
          }}
        />
      )}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
