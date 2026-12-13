// A name, a percent and a bar. The bar only repeats the number, so a screen reader skips it.
export default function PercentBar({ name, percent, nameClassName = '' }) {
  return (
    <>
      <p className="flex justify-between gap-3 text-[15px]">
        <span className={nameClassName}>{name}</span>
        {percent}%
      </p>
      <div
        aria-hidden="true"
        data-print-colours
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#dcdcdc]"
      >
        <div className="h-full rounded-full bg-plate" style={{ width: `${percent}%` }} />
      </div>
    </>
  );
}
