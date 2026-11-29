import { Link } from 'react-router';

// Shown inside the public layout, so the menu is there.
export function NotFoundPage() {
  return (
    <div>
      <h1 className="text-title">This page does not exist</h1>
      <p className="mt-4">Check the address, or go back to the list of cars.</p>
      <Link
        to="/cars"
        className="mt-4 inline-flex min-h-target items-center font-semibold text-petrol underline"
      >
        Go to the cars
      </Link>
    </div>
  );
}

// Shown when a page breaks while loading. The details stay in the browser console.
export function ErrorPage() {
  return (
    <main className="mx-auto max-w-page px-4 py-8">
      <h1 className="text-title">This page could not load</h1>
      <p className="mt-4">Reload the page. If it happens again, try again in a few minutes.</p>
      <a
        href="/"
        className="mt-4 inline-flex min-h-target items-center font-semibold text-petrol underline"
      >
        Go to the cars
      </a>
    </main>
  );
}
