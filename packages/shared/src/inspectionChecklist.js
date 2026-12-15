// The checks of an inspection. A check is [name, words for good, words for fair, words for poor].
// The inspector picks good, fair or poor, and the report shows the words of that check.
// The names of the body parts, glass, lights and tyres must match the car picture (carDiagram.js).
const WORKING = ['Working', 'Works with a fault', 'Not working'];
const PART = ['OK', 'Slight wear', 'Needs replacement'];
const FRAME = ['OK', 'Minor repair seen', 'Accident damage'];
const LEAK = ['No leakage', 'Slight seepage', 'Leakage'];
const PANEL = ['Original, no marks', 'Minor marks', 'Dent or repaint'];
const GLASS = ['OK', 'Scratched', 'Cracked'];
const LIGHT = ['Working, clear', 'Faded or weak', 'Not working or broken'];
const TYRE = ['Good tread', 'Half worn', 'Worn out or damaged'];
const SMOOTH = ['Smooth', 'Slightly rough', 'Rough'];
const NOISE = ['No noise', 'Slight noise', 'Noise'];

const SECTIONS = {
  'Body Frame & Accident': {
    Frame: [
      ['Radiator Core Support', ...FRAME],
      ['Front Chassis Rails', ...FRAME],
      ['Pillars & Roof Frame', ...FRAME],
      ['Boot Floor & Rear Frame', ...FRAME],
    ],
  },
  Engine: {
    Engine: [
      ['Engine Oil Level', 'Complete and clean', 'Black, change soon', 'Low'],
      ['Oil & Coolant Leakage', ...LEAK],
      ['Radiator & Cooling Fan', ...PART],
      ['Fan Belts & Hoses', ...PART],
      [
        'Engine Noise & Vibration',
        'Smooth and quiet',
        'Slight noise or vibration',
        'Loud or shaking',
      ],
      [
        'Exhaust Smoke & Sound',
        'No smoke, normal sound',
        'Light smoke or loud',
        'Heavy smoke or leaking',
      ],
    ],
  },
  'Transmission & Clutch': {
    Transmission: [
      ['Transmission Oil Leakage', ...LEAK],
      ['Gear Engagement', ...SMOOTH],
      ['Clutch Operation', 'Smooth', 'Slipping slightly', 'Slipping'],
    ],
  },
  Brakes: {
    Brakes: [
      ['Front Discs & Pads', 'More than 50% left', 'About 50% left', 'Less than 50% left'],
      ['Rear Brakes', 'More than 50% left', 'About 50% left', 'Less than 50% left'],
      ['Brake Fluid Leakage', ...LEAK],
      ['Hand Brake', 'Holding', 'Loose', 'Not holding'],
    ],
  },
  'Suspension & Steering': {
    Suspension: [
      ['Steering Wheel Play', 'OK', 'Slight play', 'Too much play'],
      ['Ball Joints & Tie Rod Ends', ...PART],
      ['Front Shocks & Bushes', ...PART],
      ['Rear Shocks & Bushes', ...PART],
    ],
  },
  Interior: {
    Controls: [
      ['Steering Wheel & Horn', 'OK', 'Worn or scratched', 'Damaged'],
      ['Mirrors', ...WORKING],
      ['Power Windows & Central Locking', ...WORKING],
      ['Audio & Display', ...WORKING],
    ],
    'Seats and trim': [
      ['Dashboard Condition', 'Perfect', 'Minor marks', 'Damaged'],
      ['Seats', 'Perfect', 'Minor marks', 'Torn or damaged'],
      ['Seat Belts', ...WORKING],
      ['Roof Lining & Carpet', 'Perfect', 'Minor marks', 'Torn or damaged'],
    ],
  },
  'AC & Heater': {
    'AC and heater': [
      ['AC Cooling', 'Cold', 'Weak', 'No cooling'],
      ['Heater & Blower', ...WORKING],
    ],
  },
  Electrical: {
    Electrical: [
      ['Battery Voltage & Terminals', 'OK', 'Weak or some rust', 'Low or damaged'],
      ['Alternator & Charging', 'Charging', 'Weak', 'Not charging'],
      ['Starter Operation', 'OK', 'Slow', 'Not working'],
      ['Dashboard Warning Lights', 'None on', 'Comes on sometimes', 'On'],
      ['Computer Scan', 'No error', 'Old error stored', 'Error found'],
    ],
  },
  'Exterior & Body': {
    'Body panels': [
      ['Front Bumper', ...PANEL],
      ['Bonnet', ...PANEL],
      ['Roof', ...PANEL],
      ['Boot Lid', ...PANEL],
      ['Rear Bumper', ...PANEL],
      ['Front Right Fender', ...PANEL],
      ['Front Left Fender', ...PANEL],
      ['Rear Right Fender', ...PANEL],
      ['Rear Left Fender', ...PANEL],
      ['Front Right Door', ...PANEL],
      ['Front Left Door', ...PANEL],
      ['Rear Right Door', ...PANEL],
      ['Rear Left Door', ...PANEL],
      ['Right Side Skirt', ...PANEL],
      ['Left Side Skirt', ...PANEL],
    ],
    'Glass and lights': [
      ['Front Windshield', ...GLASS],
      ['Rear Windshield', ...GLASS],
      ['Right Side Glass', ...GLASS],
      ['Left Side Glass', ...GLASS],
      ['Right Headlight', ...LIGHT],
      ['Left Headlight', ...LIGHT],
      ['Right Taillight', ...LIGHT],
      ['Left Taillight', ...LIGHT],
    ],
    Underbody: [
      ['Underside & Rust', 'Clean, no rust', 'Dirty or surface rust', 'Damaged or heavy rust'],
    ],
  },
  Tyres: {
    'Tyres and rims': [
      ['Front Right Tyre', ...TYRE],
      ['Front Left Tyre', ...TYRE],
      ['Rear Right Tyre', ...TYRE],
      ['Rear Left Tyre', ...TYRE],
      ['Spare Tyre & Tools', 'Complete', 'Worn or incomplete', 'Missing'],
    ],
  },
  'Test Drive': {
    'Road test': [
      ['Engine Pick-up', 'Good', 'Slightly slow', 'Weak'],
      ['Gear Shifting', ...SMOOTH],
      ['Braking', 'Straight and timely', 'Slightly late', 'Late or pulling'],
      ['Steering & Alignment', 'Straight and smooth', 'Pulls slightly', 'Hard or not centred'],
      ['Suspension Noise', ...NOISE],
    ],
  },
};

// The checks as rows of the checklist_items table, in the order of the report.
export function makeChecklistRows() {
  const rows = [];

  for (const [category, groups] of Object.entries(SECTIONS)) {
    for (const [groupName, checks] of Object.entries(groups)) {
      for (const [name, goodLabel, fairLabel, poorLabel] of checks) {
        rows.push({
          category: category,
          group_name: groupName,
          name: name,
          good_label: goodLabel,
          fair_label: fairLabel,
          poor_label: poorLabel,
          sort_order: rows.length + 1,
        });
      }
    }
  }

  return rows;
}

// How many checks an inspection has. The pages say "70-point" with this number.
export const INSPECTION_POINTS = makeChecklistRows().length;
