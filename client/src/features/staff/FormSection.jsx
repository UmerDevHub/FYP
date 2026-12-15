export default function FormSection({ title, Icon, children }) {
  return (
    <section className="border-t border-line p-5 first:border-t-0">
      <h2 className="flex items-center gap-2 text-(length:--ws-title)">
        <Icon aria-hidden="true" className="size-5 shrink-0 text-muted" />
        {title}
      </h2>
      <div className="mt-4 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3 [&>*:has(textarea)]:col-span-full">
        {children}
      </div>
    </section>
  );
}
