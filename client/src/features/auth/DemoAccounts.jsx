import { Spinner } from '../../components/ui.jsx';

// Demo logins from the seed data. They are on the live site too, so the project can be shown.
const DEMO_PASSWORD = 'Vehicle360demo';
const DEMO_LOGINS = [
  { label: 'Admin', email: 'admin@vehicle360.test' },
  { label: 'Manager', email: 'manager1@vehicle360.test' },
  { label: 'Sales', email: 'staff1@vehicle360.test' },
  { label: 'Customer', email: 'customer@vehicle360.test' },
];

export default function DemoAccounts({ onPick, isPending, pendingEmail }) {
  return (
    <div role="group" aria-labelledby="demo-title" className="auth-demo">
      <p id="demo-title">Demo accounts</p>
      <div className="auth-demo-row">
        {DEMO_LOGINS.map(({ label, email }) => (
          <button
            key={email}
            type="button"
            disabled={isPending}
            onClick={() => onPick({ email, password: DEMO_PASSWORD })}
          >
            {isPending && pendingEmail === email ? <Spinner /> : label}
          </button>
        ))}
      </div>
    </div>
  );
}
