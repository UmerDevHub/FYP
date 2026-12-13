import { Check, CircleCheck } from 'lucide-react';
import { Link } from 'react-router';
import crown from '../../assets/hero-crown.webp';
import { Band } from '../../components/site/parts.jsx';

// The car with the checked parts around it. x and y are the end of the line in the 520 by 370
// picture; the line runs from the car at (fromX, fromY).
const LABELS = [
  { text: 'Engine', x: 60, y: 62, fromX: 92, fromY: 150 },
  { text: 'Steering', x: 160, y: 30, fromX: 200, fromY: 108 },
  { text: 'Transmission', x: 285, y: 10, fromX: 285, fromY: 95 },
  { text: 'Interior', x: 400, y: 36, fromX: 350, fromY: 102 },
  { text: 'Suspension', x: 462, y: 76, fromX: 440, fromY: 140 },
  { text: 'Lighting', x: 70, y: 330, fromX: 120, fromY: 215 },
  { text: 'Tyres', x: 235, y: 350, fromX: 268, fromY: 280 },
  { text: 'Exterior', x: 400, y: 322, fromX: 380, fromY: 240 },
];

function InspectedCar() {
  return (
    <div className="relative mx-auto aspect-[520/370] w-full max-w-[520px]" aria-hidden="true">
      <svg viewBox="0 0 520 370" className="absolute inset-0 size-full">
        {LABELS.map((label) => {
          const isAbove = label.y < 180;
          return (
            <g key={label.text}>
              <polyline
                points={`${label.fromX},${label.fromY} ${label.fromX},${label.y + (isAbove ? 10 : -12)}`}
                fill="none"
                stroke="#6b6b6b"
              />
              <circle cx={label.fromX} cy={label.y + (isAbove ? 10 : -12)} r="2.5" fill="#434343" />
            </g>
          );
        })}
      </svg>
      <img src={crown} alt="" loading="lazy" className="absolute top-[22%] left-[7%] w-[86%]" />
      {LABELS.map((label) => (
        <span
          key={label.text}
          style={{ left: `${(label.fromX / 520) * 100}%`, top: `${(label.y / 370) * 100}%` }}
          className="absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 text-[11.5px] whitespace-nowrap uppercase max-sm:text-[9px]"
        >
          {label.text}
          <CircleCheck className="size-3.5 fill-plate text-white max-sm:size-3" />
        </span>
      ))}
      <span className="absolute right-[3%] bottom-[14%] flex size-[104px] flex-col items-center justify-center rounded-full bg-plate text-white max-sm:size-[72px]">
        <span className="text-[23px] leading-tight max-sm:text-[17px]">9/10</span>
        <span className="text-[15px] leading-tight max-sm:text-[11px]">Condition</span>
      </span>
    </div>
  );
}

export default function InspectionBand() {
  return (
    <Band>
      <div className="grid items-center gap-8 md:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="text-[16px]">Never buy a used car without</p>
          <h2 className="mt-1 font-heading text-[24px] leading-tight font-bold">
            AK Motors <span className="text-plate">Car Inspection</span>
          </h2>
          <p className="mt-6 font-heading text-[16px] font-bold">
            We inspect the car on 175 checkpoints
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-[16px]">
            {['Engine', 'Suspension', 'Exterior', 'Interior'].map((part) => (
              <li key={part} className="inline-flex items-center gap-1.5">
                <Check aria-hidden="true" className="size-5 text-plate" strokeWidth={3} />
                {part}
              </li>
            ))}
          </ul>
          <Link
            to="/book-inspection"
            className="site-btn site-btn-accent mt-7 min-h-[48px] px-4 text-[20px]"
          >
            Schedule Inspection
          </Link>
        </div>
        <InspectedCar />
      </div>
    </Band>
  );
}
