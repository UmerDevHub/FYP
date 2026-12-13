// Ordered vertical timeline list (<ol>/<li>) with decorative icon dots and connector lines.
export function TimelineItem({ icon: Icon, dotClass, isLast, children }) {
  return (
    <li className="relative flex gap-3.5">
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute top-8 bottom-[-20px] left-[15px] w-0.5 bg-line"
        />
      )}
      <span
        aria-hidden="true"
        className={`relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border ${dotClass}`}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">{children}</div>
    </li>
  );
}

export default function Timeline({ children }) {
  return <ol className="mt-4 space-y-5">{children}</ol>;
}
