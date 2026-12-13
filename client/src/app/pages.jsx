import { Link } from 'react-router';
import CarOutline from '../components/site/CarOutline.jsx';

function MessageBox({ title, text, children }) {
  return (
    <div className="site-container py-12">
      <div className="site-box flex flex-col items-center px-6 py-14 text-center">
        <CarOutline className="h-20 w-44" />
        <h1 className="site-title mt-6">{title}</h1>
        <p className="mt-2 mb-6">{text}</p>
        {children}
      </div>
    </div>
  );
}

// Shown inside the public layout, so the menu is there.
export function NotFoundPage() {
  return (
    <>
      <title>Page not found | AK Motors</title>
      <MessageBox
        title="This page does not exist"
        text="Check the address, or go back to the list of cars."
      >
        <Link to="/cars" className="site-btn site-btn-accent">
          See All Cars
        </Link>
      </MessageBox>
    </>
  );
}

// Shown when a page breaks while loading. The details stay in the browser console.
export function ErrorPage() {
  return (
    <main className="site min-h-screen">
      <MessageBox
        title="This page could not load"
        text="Reload the page. If it happens again, try again in a few minutes."
      >
        <a href="/" className="site-btn site-btn-accent">
          Go to the Home Page
        </a>
      </MessageBox>
    </main>
  );
}
