// Icon shows only with a tone. isFlush: the content touches the edges.
export default function Section({
  id,
  title,
  text,
  Icon,
  tone = 'neutral',
  actions,
  isFlush = false,
  className = '',
  children,
}) {
  return (
    <section id={id} className={`ws-card flex min-w-0 scroll-mt-20 flex-col ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-4.5 pb-3">
        <div className="min-w-0 flex-1 basis-40">
          <h2
            data-tone={tone}
            className="flex items-center gap-2 text-(length:--ws-title) leading-snug"
          >
            {Icon && tone !== 'neutral' && (
              <Icon aria-hidden="true" weight="fill" className="ws-tone size-5 shrink-0" />
            )}
            <span className="min-w-0">{title}</span>
          </h2>
          {text && <p className="mt-0.5 text-(length:--ws-note) text-muted">{text}</p>}
        </div>
        {actions}
      </div>
      {isFlush ? children : <div className="flex flex-1 flex-col px-5 pt-1 pb-5">{children}</div>}
    </section>
  );
}
