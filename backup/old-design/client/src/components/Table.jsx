// Work table: cards on a phone; on md+ a white card holding a table with a soft grey header row,
// thin lines between rows and a quiet hover. Props stay { head, children }.
export default function Table({ head, children }) {
  return (
    <div className="mt-5 md:overflow-x-auto md:rounded-2xl md:border md:border-line md:bg-white md:p-2 md:shadow-2xs">
      <table className="block w-full text-left md:table">
        <thead className="hidden md:table-header-group [&_th]:bg-paper [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-[12.5px] [&_th]:font-medium [&_th]:whitespace-nowrap [&_th]:text-muted [&_th:first-child]:rounded-l-lg [&_th:last-child]:rounded-r-lg">
          <tr>{head}</tr>
        </thead>
        <tbody className="grid gap-3 md:table-row-group md:divide-y md:divide-line [&_tr]:relative [&_tr]:block [&_tr]:rounded-2xl [&_tr]:border [&_tr]:border-line [&_tr]:bg-white [&_tr]:p-4 [&_tr]:shadow-2xs md:[&_tr]:static md:[&_tr]:table-row md:[&_tr]:rounded-none md:[&_tr]:border-0 md:[&_tr]:bg-transparent md:[&_tr]:p-0 md:[&_tr]:shadow-none md:[&_tr]:transition-colors md:[&_tr:hover]:bg-paper/70 [&_td]:block [&_td]:py-0.5 [&_td]:text-[13.5px] [&_td]:text-ink md:[&_td]:table-cell md:[&_td]:px-4 md:[&_td]:py-3 md:[&_td]:align-middle">
          {children}
        </tbody>
      </table>
    </div>
  );
}
