// A plain work table. head is the row of th cells. On a phone it scrolls inside its own box.
export default function Table({ head, children }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full border-y border-line text-left [&_td]:p-3 [&_th]:p-3">
        <thead className="bg-petrol-tint">
          <tr>{head}</tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}
