import { CheckCircle2, CircleMinus } from 'lucide-react';

export default function ActiveBadge({ isActive }) {
  if (isActive) {
    return (
      <span className="ui-badge inline-flex items-center gap-1.5 rounded-full border border-pass/25 bg-pass/10 px-2.5 py-0.5 text-[12.5px] font-semibold text-pass">
        <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0" />
        <span>Active</span>
      </span>
    );
  }
  return (
    <span className="ui-badge inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-0.5 text-[12.5px] font-semibold text-muted">
      <CircleMinus aria-hidden="true" className="size-3.5 shrink-0" />
      <span>Inactive</span>
    </span>
  );
}
