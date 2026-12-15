import { CalendarDays, Fuel, Gauge } from 'lucide-react';
import { Link } from 'react-router';
import { BODY_FILTER_OPTIONS, carWord } from '../../lib/carOptions.js';
import { formatDate, formatMileage } from '../../lib/format.js';

// The gear stick drawing for the transmission
function GearIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M4 6v12M12 6v12M20 6v6H4" />
      {[4, 12, 20].map((x) => (
        <circle key={x} cx={x} cy="4" r="1.6" fill="currentColor" />
      ))}
      {[4, 12].map((x) => (
        <circle key={x} cx={x} cy="20" r="1.6" fill="currentColor" />
      ))}
    </svg>
  );
}

function getBorderClasses(place) {
  let classes = '';
  if (place > 0) {
    classes += ' border-l max-sm:border-l-0';
  }
  if (place % 2 === 1) {
    classes += ' max-sm:border-l';
  }
  if (place > 1) {
    classes += ' max-sm:border-t';
  }
  return classes;
}

// Four boxes in a row: year, mileage, fuel and gearbox
export function MainFacts({ car }) {
  const facts = [
    {
      Icon: CalendarDays,
      text: car.year,
      to: `/cars?yearFrom=${car.year}&yearTo=${car.year}`,
    },
    { Icon: Gauge, text: formatMileage(car.mileageKm), to: null },
    { Icon: Fuel, text: carWord(car.fuelType), to: `/cars?fuel=${car.fuelType}` },
    {
      Icon: GearIcon,
      text: carWord(car.transmission),
      to: `/cars?transmission=${car.transmission}`,
    },
  ];

  return (
    <ul className="grid grid-cols-4 border border-line text-center text-[16px] max-sm:grid-cols-2">
      {facts.map((fact, place) => {
        const Icon = fact.Icon;
        let content = fact.text;
        if (fact.to) {
          content = (
            <Link to={fact.to} className="site-link">
              {fact.text}
            </Link>
          );
        }

        return (
          <li
            key={fact.text}
            className={`flex flex-col items-center gap-3 border-line px-2 py-[18px]${getBorderClasses(place)}`}
          >
            <Icon aria-hidden="true" className="size-[26px]" strokeWidth={2} />
            {content}
          </li>
        );
      })}
    </ul>
  );
}

function getRowClasses(place) {
  let classes = 'flex justify-between gap-3 border-line px-2.5 py-3';
  if (place > 1) {
    classes += ' border-t';
  } else {
    classes += ' sm:border-t';
  }
  if (place === 1) {
    classes += ' max-sm:border-t';
  }
  return classes;
}

export function FactTable({ car }) {
  const body = BODY_FILTER_OPTIONS.find((option) => option.value === car.bodyType);
  let bodyLabel = '';
  if (body) {
    bodyLabel = body.label;
  }
  let engine = '';
  if (car.engineCc) {
    engine = `${car.engineCc} cc`;
  }

  const allFacts = [
    {
      label: 'City',
      value: car.branchCity,
      to: `/cars?city=${encodeURIComponent(car.branchCity)}`,
    },
    { label: 'Color', value: car.colour },
    { label: 'Variant', value: car.variant },
    { label: 'Engine Capacity', value: engine },
    { label: 'Body Type', value: bodyLabel, to: `/cars?bodyType=${car.bodyType}` },
    { label: 'Listed On', value: formatDate(car.listedAt) },
    { label: 'Branch', value: car.branchName },
    { label: 'Car Ref #', value: car.id },
  ];

  // A fact without a value is left out
  const facts = [];
  for (const fact of allFacts) {
    if (fact.value) {
      facts.push(fact);
    }
  }

  return (
    <dl className="grid grid-cols-2 gap-x-6 text-[14px] max-sm:grid-cols-1">
      {facts.map((fact, place) => {
        let content = fact.value;
        if (fact.to) {
          content = (
            <Link to={fact.to} className="site-link">
              {fact.value}
            </Link>
          );
        }

        return (
          <div key={fact.label} className={getRowClasses(place)}>
            <dt>{fact.label}</dt>
            <dd className="text-right">{content}</dd>
          </div>
        );
      })}
    </dl>
  );
}
