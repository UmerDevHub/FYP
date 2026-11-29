import { SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { Link } from 'react-router';
import { formatDate } from '../../lib/format.js';

// What the customer should know about each status, in one sentence.
export default function NextStep({ sellRequest }) {
  if (sellRequest.status === SELL_REQUEST_STATUS.ACCEPTED) {
    return (
      <p className="mt-1 font-semibold">
        Bring the car to {sellRequest.branchName} by {formatDate(sellRequest.expiresAt)}.
      </p>
    );
  }
  if (sellRequest.status === SELL_REQUEST_STATUS.REJECTED) {
    return <p className="mt-1">Reason: {sellRequest.decisionReason}</p>;
  }
  if (sellRequest.status === SELL_REQUEST_STATUS.EXPIRED) {
    return (
      <p className="mt-1">
        This request expired on {formatDate(sellRequest.expiresAt)}. Send a new sell request if you
        still want to sell.{' '}
        <Link to="/sell" className="font-semibold text-petrol underline">
          Sell your car
        </Link>
      </p>
    );
  }
  return null;
}
