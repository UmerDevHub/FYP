import ArrivalForm from './ArrivalForm.jsx';

// FR-SS-01: a car that was in the showroom before the system. It skips the inspection.
export default function ExistingStockPage() {
  return (
    <div>
      <title>Record existing stock | AK Motors</title>
      <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
        Record existing stock
      </h1>
      <p className="mt-1 text-[14px] text-muted">
        A car that was already in the showroom. The manager confirms it and sets its price.
      </p>
      <ArrivalForm startValues={{}} isExistingStock />
    </div>
  );
}
