import { CarFront, ClipboardCheck, FileText, UserCheck } from 'lucide-react';

const STEPS = [
  {
    Icon: CarFront,
    title: 'The car arrives',
    text: 'The car is brought to one of our branches and recorded by our staff.',
  },
  {
    Icon: ClipboardCheck,
    title: '24-point check',
    text: 'We check the exterior, engine, brakes, suspension, interior and electrical parts.',
  },
  {
    Icon: UserCheck,
    title: 'Manager review',
    text: 'The branch manager reads the results and photos, then approves the car.',
  },
  {
    Icon: FileText,
    title: 'Report goes online',
    text: 'The full report is shown on the car’s page, with the faults too.',
  },
];

export default function HomeInspection() {
  return (
    <section className="border-y border-line bg-paper">
      <div className="mx-auto max-w-page px-4 py-14 sm:px-8 lg:px-12 lg:py-20">
        <h2 className="text-[26px] font-extrabold tracking-tight text-petrol sm:text-[32px]">
          How inspection works
        </h2>
        <p className="mt-1 text-muted">Four steps before a car is listed for sale.</p>
        {/* A real sequence, so the steps sit on one numbered line instead of four equal boxes. */}
        <ol className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ Icon, title, text }, index) => (
            <li key={title} className="relative border-t-2 border-line pt-7">
              <span
                aria-hidden="true"
                className="absolute -top-4 left-0 flex size-8 items-center justify-center rounded-full bg-petrol font-heading text-[14px] font-bold text-white"
              >
                {index + 1}
              </span>
              <h3 className="flex items-center gap-2 text-[17px] font-bold text-petrol">
                <Icon aria-hidden="true" className="size-5 shrink-0 text-plate" />
                {title}
              </h3>
              <p className="mt-2 max-w-[34ch] text-[15px] text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
