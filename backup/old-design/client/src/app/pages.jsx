import { CarFront, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router';

// Shown inside the public layout, so the menu is there.
export function NotFoundPage() {
  return (
    <div className="mx-auto mt-6 flex max-w-lg flex-col items-center rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs">
      <span
        aria-hidden="true"
        className="inline-flex size-14 items-center justify-center rounded-full bg-petrol-tint text-petrol"
      >
        <CarFront className="size-7" />
      </span>
      <h1 className="mt-4 font-heading text-[24px] font-bold text-petrol">
        This page does not exist
      </h1>
      <p className="mt-2 text-[14.5px] text-muted">
        Check the address, or go back to the list of cars.
      </p>
      <Link
        to="/cars"
        className="mt-5 inline-flex min-h-target items-center justify-center rounded-xl bg-plate px-5 font-heading text-[14px] font-bold text-ink shadow-2xs transition-[background-color,color,filter,scale] hover:brightness-95"
      >
        Go to the cars
      </Link>
    </div>
  );
}

// Shown when a page breaks while loading. The details stay in the browser console.
export function ErrorPage() {
  return (
    <main className="mx-auto max-w-page px-4 py-12">
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs">
        <span
          aria-hidden="true"
          className="inline-flex size-14 items-center justify-center rounded-full bg-fail/10 text-fail"
        >
          <TriangleAlert className="size-7" />
        </span>
        <h1 className="mt-4 font-heading text-[24px] font-bold text-petrol">
          This page could not load
        </h1>
        <p className="mt-2 text-[14.5px] text-muted">
          Reload the page. If it happens again, try again in a few minutes.
        </p>
        <a
          href="/"
          className="mt-5 inline-flex min-h-target items-center justify-center rounded-xl bg-plate px-5 font-heading text-[14px] font-bold text-ink shadow-2xs transition-[background-color,color,filter,scale] hover:brightness-95"
        >
          Go to the cars
        </a>
      </div>
    </main>
  );
}
