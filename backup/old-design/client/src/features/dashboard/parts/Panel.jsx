// A white card with its icon, title and the controls on the right.
export default function Panel({ Icon, title, actions, className = '', children }) {
  return (
    <section className={`ws-card flex min-w-0 flex-col p-4 sm:p-5 ${className}`}>
      <div className="flex min-h-[34px] flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[14px]">
          <Icon aria-hidden="true" className="size-[17px] text-muted" />
          {title}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
