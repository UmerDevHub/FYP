// One part of a long form, inside the form's single card: a small heading, then the fields in a
// grid that fills the width. A notes box takes the whole row.
export default function FormSection({ icon: Icon, title, children }) {
  return (
    <section className="border-t border-line px-5 py-5 first:border-t-0 sm:px-6">
      <h2 className="flex items-center gap-2 text-[15px] font-semibold text-petrol">
        <Icon aria-hidden="true" className="size-4 shrink-0 text-muted" />
        <span>{title}</span>
      </h2>
      <div className="mt-4 grid items-start gap-x-4 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3 [&>*:has(textarea)]:col-span-full">
        {children}
      </div>
    </section>
  );
}
