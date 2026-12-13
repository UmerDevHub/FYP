import { Phone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useBranches } from '../sell/sellHooks.js';

export function useBranchPhone(branchName) {
  const branches = useBranches().data ?? [];
  return branches.find((branch) => branch.name === branchName)?.phone ?? null;
}

// Shows the number of the branch after a click; then it is a link that calls. A branch without a
// number has a link to the car page instead.
export default function PhoneButton({ car, className }) {
  const phone = useBranchPhone(car.branchName);
  const [isShown, setIsShown] = useState(false);

  if (!phone) {
    return (
      <Link to={`/cars/${car.id}`} className={`site-btn site-btn-accent ${className}`}>
        View Details
      </Link>
    );
  }
  return (
    <CallButton
      phone={phone}
      isShown={isShown}
      onShow={() => setIsShown(true)}
      className={className}
    />
  );
}

// The same button for a place that keeps isShown itself, such as the car page with its two buttons.
export function CallButton({ phone, isShown, onShow, className = '' }) {
  const icon = (
    <Phone aria-hidden="true" className="size-4 shrink-0 fill-current" strokeWidth={1} />
  );
  if (isShown) {
    return (
      <a href={`tel:${phone}`} className={`site-btn site-btn-accent ${className}`}>
        {icon}
        {phone}
      </a>
    );
  }
  return (
    <button type="button" onClick={onShow} className={`site-btn site-btn-accent ${className}`}>
      {icon}
      Show Phone No.
    </button>
  );
}
