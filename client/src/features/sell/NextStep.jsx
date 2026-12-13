import { SELL_REQUEST_STATUS } from '@v360/shared/constants';

// What the customer should know about each status, in one sentence.
export default function NextStep({ sellRequest }) {
  if (sellRequest.status === SELL_REQUEST_STATUS.PENDING) {
    return <p>We will review your request.</p>;
  }
  if (sellRequest.status === SELL_REQUEST_STATUS.ACCEPTED) {
    return (
      <p>
        <b>Next step:</b> bring the car to {sellRequest.branchName}.
      </p>
    );
  }
  if (sellRequest.status === SELL_REQUEST_STATUS.REJECTED) {
    return (
      <p>
        <b>Reason:</b> {sellRequest.decisionReason}
      </p>
    );
  }
  if (sellRequest.status === SELL_REQUEST_STATUS.COMPLETED) {
    return <p>We received your car.</p>;
  }
  return null;
}
