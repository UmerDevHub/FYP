import { AGEING_GROUP } from '@v360/shared/ageing';
import { isInStock } from './stock.js';

const OLD_LOOKS = {
  [AGEING_GROUP.OLD]: { tone: 'warn', weight: 'font-medium' },
  [AGEING_GROUP.VERY_OLD]: { tone: 'fail', weight: 'font-semibold' },
};

export default function DaysInStock({ vehicle }) {
  if (!isInStock(vehicle)) return <span className="text-muted">Not in stock</span>;
  const look = OLD_LOOKS[vehicle.ageingGroup];
  if (!look) return vehicle.daysInStock;
  return (
    <span data-tone={look.tone} className={`ws-tone ${look.weight}`}>
      {vehicle.daysInStock}
    </span>
  );
}
