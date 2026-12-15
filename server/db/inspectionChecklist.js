// The old 175-point checklist. Only migration 022 uses it, so keep it as it is; the checklist in use
// is packages/shared/src/inspectionChecklist.js.
// The checklist of a full car inspection: 9 sections, each with smaller groups of checks.
// A check is [name, words for good, words for fair, words for poor]. The inspector chooses good,
// fair or poor; the report shows the words of that check, such as "No leakage".
const OK = ['OK', 'Minor issue', 'Needs repair'];
const WORKING = ['Working', 'Works with a fault', 'Not working'];
const PART = ['OK', 'Slight wear', 'Needs replacement'];
const FRAME = ['OK', 'Minor repair seen', 'Accident damage'];
const LIGHT = ['Not present', 'Comes on sometimes', 'Present'];
const COVER = ['Perfect', 'Minor spots', 'Torn or damaged'];
const PANEL = ['Original, no marks', 'Minor marks', 'Dent or repaint'];
const LEAK = ['No leakage', 'Slight seepage', 'Leakage'];
const GLASS = ['OK', 'Scratched', 'Cracked'];

const SECTIONS = {
  'Body Frame Accident Checklist': {
    'Body frame': [
      ['Radiator Core Support', ...FRAME],
      ['Right Strut Tower Apron', ...FRAME],
      ['Left Strut Tower Apron', ...FRAME],
      ['Right Front Rail', ...FRAME],
      ['Left Front Rail', ...FRAME],
      ['Cowl Panel Firewall', ...FRAME],
      ['Right A Pillar', ...FRAME],
      ['Left A Pillar', ...FRAME],
      ['Right B Pillar', ...FRAME],
      ['Left B Pillar', ...FRAME],
      ['Right C Pillar', ...FRAME],
      ['Left C Pillar', ...FRAME],
      ['Boot Floor', ...FRAME],
      ['Boot Lock Pillar', ...FRAME],
      ['Rear Sub Frame', ...FRAME],
      ['Front Sub Frame', ...FRAME],
    ],
  },
  'Engine / Transmission / Clutch': {
    'Fluids and filters': [
      ['Engine Oil Level', 'Complete and clean', 'Black, change soon', 'Low'],
      ['Engine Oil Leakage', ...LEAK],
      ['Transmission Oil Leakage', ...LEAK],
      ['Coolant Leakage', ...LEAK],
      ['Brake Oil Leakage', ...LEAK],
    ],
    'Mechanical check': [
      ['Fan Belts', ...PART],
      ['Wiring Harness', ...OK],
      ['Engine Blow (Manual Check)', 'Not present', 'Slight', 'Present'],
      ['Engine Noise', 'No noise', 'Slight noise', 'Loud noise'],
      ['Engine Vibration', 'No vibration', 'Slight vibration', 'Strong vibration'],
      ['Engine Mounts', ...PART],
      ['Pulleys (Adjuster)', ...PART],
      ['Hoses', ...PART],
      ['Engine Number Visible', 'Yes', 'Hard to read', 'No'],
    ],
    'Exhaust check': [
      ['Exhaust Sound', 'OK', 'Slightly loud', 'Loud or leaking'],
      ['Exhaust Smoke', 'No smoke', 'Light smoke', 'Heavy smoke'],
    ],
    'Engine cooling system': [
      ['Radiator', ...PART],
      ['Suction Fan', ...WORKING],
    ],
    'Transmission and clutch': [
      ['Gear Engagement', 'Smooth', 'Slightly rough', 'Rough'],
      ['Clutch Operation', 'Smooth', 'Slipping slightly', 'Slipping'],
    ],
    'Engine electronics': [['Starter Operation', 'OK', 'Slow', 'Not working']],
  },
  Brakes: {
    'Mechanical check': [
      ['Front Right Disc', 'Smooth', 'Slight lining', 'Deep lining'],
      ['Front Left Disc', 'Smooth', 'Slight lining', 'Deep lining'],
      ['Front Right Brake Pad', 'More than 50%', 'About 50%', 'Less than 50%'],
      ['Front Left Brake Pad', 'More than 50%', 'About 50%', 'Less than 50%'],
      ['Parking / Hand Brake', 'OK', 'Loose', 'Not holding'],
    ],
  },
  'Suspension / Steering': {
    'Front suspension': [
      ['Steering Wheel Play', 'OK', 'Slight play', 'Too much play'],
      ['Right Ball Joint', ...PART],
      ['Left Ball Joint', ...PART],
      ['Right Z Link', ...PART],
      ['Left Z Link', ...PART],
      ['Right Tie Rod End', ...PART],
      ['Left Tie Rod End', ...PART],
      ['Front Right Boot', ...PART],
      ['Front Left Boot', ...PART],
      ['Front Right Bushes', ...PART],
      ['Front Left Bushes', ...PART],
      ['Front Right Shock', ...PART],
      ['Front Left Shock', ...PART],
    ],
    'Rear suspension': [
      ['Rear Right Bushes', ...PART],
      ['Rear Left Bushes', ...PART],
      ['Rear Right Shock', ...PART],
      ['Rear Left Shock', ...PART],
    ],
  },
  Interior: {
    'Steering controls': [
      ['Steering Wheel Condition', 'OK', 'Scratched', 'Damaged'],
      ['Horn', ...WORKING],
      ['Lights Lever / Switch', ...WORKING],
      ['Wiper / Washer Lever', ...WORKING],
    ],
    Mirrors: [
      ['Right Side Mirror', ...WORKING],
      ['Left Side Mirror', ...WORKING],
      ['Rear View Mirror', ...WORKING],
    ],
    Seats: [
      ['Right Seat Adjuster', ...WORKING],
      ['Left Seat Adjuster', ...WORKING],
      ['Right Seat Belt', ...WORKING],
      ['Left Seat Belt', ...WORKING],
      ['Rear Seat Belts', ...WORKING],
      ['Glove Box', ...WORKING],
    ],
    'Windows and central locking': [
      ['Front Right Window', ...WORKING],
      ['Front Left Window', ...WORKING],
      ['Rear Right Window', ...WORKING],
      ['Rear Left Window', ...WORKING],
      ['Window Safety Lock', ...WORKING],
      ['Central Locking', ...WORKING],
    ],
    'Dash and roof controls': [
      ['Interior Lights', ...WORKING],
      ['Dash Controls - A/C', ...WORKING],
      ['Dash Controls - Defog', ...WORKING],
      ['Dash Controls - Hazard Lights', ...WORKING],
      ['Audio / Video', ...WORKING],
      ['Rear View Camera', ...WORKING],
      ['Boot Release Lever / Button', ...WORKING],
      ['Fuel Cap Release Lever / Button', ...WORKING],
      ['Bonnet Release Lever / Button', ...WORKING],
    ],
    Upholstery: [
      ['Roof Lining', ...COVER],
      ['Floor Mats', ...COVER],
      ['Front Right Seat Cover', ...COVER],
      ['Front Left Seat Cover', ...COVER],
      ['Rear Seat Cover', ...COVER],
      ['Dashboard Condition', ...COVER],
    ],
    Equipment: [
      ['Spare Tyre', 'Present', 'Worn', 'Missing'],
      ['Tools', 'Complete', 'Incomplete', 'Missing'],
      ['Jack', 'Present', 'Faulty', 'Missing'],
    ],
  },
  'AC / Heater': {
    'AC and heater check': [
      ['AC Fitted', 'Yes', 'Incomplete', 'No'],
      ['AC Operation', 'Yes', 'Works with a fault', 'No'],
      ['Blower', 'Excellent air throw', 'Weak air throw', 'Not working'],
      ['Cooling', 'Excellent', 'Weak', 'No cooling'],
      ['Heating', 'Excellent', 'Weak', 'No heating'],
    ],
  },
  'Electrical & Electronics': {
    'Computer check': [
      ['Computer Check / Malfunction', 'No error', 'Old error stored', 'Error found'],
      ['Battery Warning Light', ...LIGHT],
      ['Oil Pressure Warning Light', ...LIGHT],
      ['Temperature Warning Light', ...LIGHT],
      ['Air Bag Warning Light', ...LIGHT],
      ['Power Steering Warning Light', ...LIGHT],
      ['ABS Warning Light', ...LIGHT],
      ['Key Fob Battery Low Light', ...LIGHT],
    ],
    Battery: [
      ['Battery Voltage', '12 V or more', 'Slightly low', 'Low'],
      ['Battery Terminals', 'OK', 'Some rust', 'Damaged'],
      ['Battery Charging', 'OK', 'Weak', 'Not charging'],
      ['Alternator Operation', 'OK', 'Noisy', 'Not working'],
    ],
    'Instrument cluster': [
      ['Gauges', ...WORKING],
      ['Odometer', ...WORKING],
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
    'Car frame': [
      ['Boot Lock', 'OK', 'Stiff', 'Not working'],
      ['Front Windshield', ...GLASS],
      ['Rear Windshield', ...GLASS],
      ['Front Right Door Glass', ...GLASS],
      ['Front Left Door Glass', ...GLASS],
      ['Rear Right Door Glass', ...GLASS],
      ['Rear Left Door Glass', ...GLASS],
      ['Windscreen Wiper', 'Cleaning properly', 'Leaves lines', 'Not cleaning'],
      ['Car Underside', 'Clean', 'Dirty', 'Damaged'],
      ['Rust', 'No rust', 'Surface rust', 'Heavy rust'],
    ],
    'Exterior lights': [
      ['Right Headlight (Working)', ...WORKING],
      ['Left Headlight (Working)', ...WORKING],
      ['Right Headlight (Condition)', 'Perfect', 'Faded', 'Cracked or broken'],
      ['Left Headlight (Condition)', 'Perfect', 'Faded', 'Cracked or broken'],
      ['Right Taillight (Working)', ...WORKING],
      ['Left Taillight (Working)', ...WORKING],
      ['Right Taillight (Condition)', 'Perfect', 'Faded', 'Cracked or broken'],
      ['Left Taillight (Condition)', 'Perfect', 'Faded', 'Cracked or broken'],
      ['Fog Lights', ...WORKING],
    ],
  },
  Tyres: {
    'Front tyres': [
      ['Front Right Tyre Tread', 'Good tread', 'Half worn', 'Worn out'],
      ['Front Right Tyre Wall', 'No cracks', 'Small cracks', 'Cracked'],
      ['Front Right Rim', 'Clean', 'Scratched', 'Bent or cracked'],
      ['Front Left Tyre Tread', 'Good tread', 'Half worn', 'Worn out'],
      ['Front Left Tyre Wall', 'No cracks', 'Small cracks', 'Cracked'],
      ['Front Left Rim', 'Clean', 'Scratched', 'Bent or cracked'],
    ],
    'Rear tyres': [
      ['Rear Right Tyre Tread', 'Good tread', 'Half worn', 'Worn out'],
      ['Rear Right Tyre Wall', 'No cracks', 'Small cracks', 'Cracked'],
      ['Rear Right Rim', 'Clean', 'Scratched', 'Bent or cracked'],
      ['Rear Left Tyre Tread', 'Good tread', 'Half worn', 'Worn out'],
      ['Rear Left Tyre Wall', 'No cracks', 'Small cracks', 'Cracked'],
      ['Rear Left Rim', 'Clean', 'Scratched', 'Bent or cracked'],
    ],
    'Tyre set': [
      ['Tyre Size', 'Correct size', 'Mixed sizes', 'Wrong size'],
      ['Wheel Caps', 'Present', 'Scratched', 'Missing'],
    ],
  },
  'Test Drive': {
    'Road test': [
      ['Engine Pick', 'OK', 'Slightly slow', 'Weak'],
      ['Drive Shaft Noise', 'No noise', 'Slight noise', 'Noise'],
      ['Gear Shifting', 'Smooth', 'Slight jerk', 'Jerks'],
      ['Brake Pedal Operation', 'Timely response', 'Slightly late', 'Late response'],
      ['ABS Operation', 'Timely response', 'Slightly late', 'Not working'],
      ['Front Suspension (While Driving)', 'No noise', 'Slight noise', 'Noise'],
      ['Rear Suspension (While Driving)', 'No noise', 'Slight noise', 'Noise'],
      ['Steering Operation (While Driving)', 'Smooth', 'Slightly hard', 'Hard'],
      ['Steering Wheel Alignment (While Driving)', 'Centred', 'Pulls slightly', 'Not centred'],
      ['AC Operation (While Driving)', 'Perfect', 'Weak', 'Not working'],
      ['Heater Operation (While Driving)', 'Perfect', 'Weak', 'Not working'],
      ['Speedometer (While Driving)', ...WORKING],
    ],
  },
};

// The checklist as rows of the checklist_items table, in the order of the report.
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
