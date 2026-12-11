import { ClipboardCheck, MapPin, Tag } from 'lucide-react';

const POINTS = [
  {
    Icon: ClipboardCheck,
    title: 'Inspected cars only',
    text: 'Every car is checked on 24 points, and the report is on its page.',
  },
  {
    Icon: Tag,
    title: 'The price is on the page',
    text: 'See what each car costs before you call or visit.',
  },
  {
    Icon: MapPin,
    title: 'See it before you pay',
    text: 'Book a test drive at the branch where the car is.',
  },
];

// Three plain reasons in one row under the search box.
export default function HomeServices() {
  return (
    <section id="services" className="mx-auto max-w-page px-4 pt-12 sm:px-8 lg:px-12">
      <h2 className="sr-only">Why AK Motors</h2>
      <ul className="grid gap-8 border-b border-line pb-12 md:grid-cols-3">
        {POINTS.map(({ Icon, title, text }) => (
          <li key={title} className="flex gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-plate-tint text-plate">
              <Icon aria-hidden="true" className="size-6" />
            </span>
            <div>
              <h3 className="text-[17px] font-bold text-petrol">{title}</h3>
              <p className="mt-1 text-[15px] text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
