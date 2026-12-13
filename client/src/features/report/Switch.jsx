// An on-off switch with its name on the left. The whole row can be clicked.
export default function Switch({ label, isOn, onChange, className = '' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      onClick={() => onChange(!isOn)}
      className={`flex cursor-pointer items-center justify-between gap-4 text-left ${className}`}
    >
      {label}
      <span
        aria-hidden="true"
        className={`flex h-6 w-12 shrink-0 items-center rounded-full border p-px transition-colors ${
          isOn ? 'border-plate bg-plate' : 'border-[#cfcfcf] bg-[#e2e2e2]'
        }`}
      >
        <span
          className={`size-5 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.3)] transition-transform ${
            isOn ? 'translate-x-6' : ''
          }`}
        />
      </span>
    </button>
  );
}
