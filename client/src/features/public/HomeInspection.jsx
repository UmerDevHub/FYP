import {
  Armchair,
  CarFront,
  ClipboardCheck,
  Cog,
  Disc3,
  FileText,
  ShieldCheck,
  UserCheck,
  Zap,
} from 'lucide-react';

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

// The six parts of the checklist and how many points each has: 24 in all.
const CHECKED_PARTS = [
  { Icon: CarFront, name: 'Exterior', points: 6 },
  { Icon: Cog, name: 'Engine', points: 5 },
  { Icon: Disc3, name: 'Transmission and brakes', points: 3 },
  { Icon: ShieldCheck, name: 'Suspension and steering', points: 3 },
  { Icon: Armchair, name: 'Interior', points: 5 },
  { Icon: Zap, name: 'Electrical', points: 2 },
];

export default function HomeInspection() {
  return (
    <section className="border-y border-[#f6dfca] bg-linear-to-b from-[#fff8f1] to-[#ffeedd]">
      <div className="mx-auto max-w-page px-4 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-[28px] font-extrabold tracking-tight text-balance text-petrol sm:text-[36px]">
            How inspection works
          </h2>
          <p className="mt-2 text-muted">
            Every car goes through four steps before it is listed for sale.
          </p>
        </div>

        <ol className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ Icon, title, text }, index) => (
            <li
              key={title}
              className="relative rounded-2xl border border-[#f6dfca] bg-white px-5 pt-10 pb-6 text-center shadow-[0_10px_30px_-18px_rgb(188_75_0_/_0.35)]"
            >
              {/* The dashed line joins this step to the next one on a wide screen. */}
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-[calc(50%+40px)] hidden w-[calc(100%-60px)] border-t-2 border-dashed border-[#e8a574] lg:block"
                />
              )}
              <span className="absolute -top-7 left-1/2 flex size-14 -translate-x-1/2 items-center justify-center rounded-full bg-plate text-white ring-6 ring-[#fff3e8]">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <p className="text-[13px] font-bold text-plate">Step {index + 1}</p>
              <h3 className="mt-1 text-[18px] font-bold text-petrol">{title}</h3>
              <p className="mx-auto mt-2 max-w-[30ch] text-[14.5px] leading-relaxed text-muted">
                {text}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10 rounded-2xl border border-[#f6dfca] bg-white/70 p-5 sm:p-6">
          <h3 className="text-center text-[16px] font-bold text-petrol">
            What we check on every car
          </h3>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {CHECKED_PARTS.map(({ Icon, name, points }) => (
              <li key={name} className="flex flex-col items-center gap-1.5 px-1 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-plate-tint text-plate">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="text-[13.5px] leading-snug font-semibold text-petrol">{name}</span>
                <span className="text-[12.5px] text-muted">{points} points</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
