import { INSPECTION_RESULT } from './constants.js';
import { describeResult } from './inspectionScore.js';

// The car picture of the inspection report: the body seen from above with both sides folded out.
// The website draws it as SVG and the PDF uses the same shapes. The front of the car is at the top.
export const DIAGRAM_SIZE = { width: 560, height: 674 };

// The left half is drawn by hand; the right half is the same shape mirrored.
const LEFT_SIDE = {
  'Front Left Fender': {
    path: 'M48 62 Q100 46 126 70 Q150 128 158 206 H70 V184 A48 48 0 0 0 70 88 H48 Z',
    label: [136, 160],
  },
  'Front Left Door': { path: 'M48 214 H150 Q160 268 162 330 H48 Z', label: [78, 272] },
  'Rear Left Door': {
    path: 'M48 338 H162 Q162 396 156 438 Q140 452 116 452 H68 Q48 452 48 432 Z',
    label: [78, 396],
  },
  'Rear Left Fender': {
    path: 'M70 460 H158 Q152 556 126 606 Q100 626 48 614 V574 H70 A48 48 0 0 0 70 478 Z',
    label: [136, 516],
  },
  'Left Side Skirt': { path: 'M14 214 H38 V440 H14 Z', label: [26, 327] },
};

const MIDDLE = {
  'Front Bumper': {
    path: 'M182 10 H378 Q390 10 391 22 L396 56 H164 L169 22 Q170 10 182 10 Z',
    label: [280, 34],
  },
  Bonnet: {
    path: 'M190 70 H370 Q384 120 386 196 Q280 172 174 196 Q176 120 190 70 Z',
    label: [280, 126],
  },
  Roof: { path: 'M194 280 Q280 270 366 280 V452 Q280 462 194 452 Z', label: [280, 366] },
  'Boot Lid': { path: 'M178 526 Q280 541 382 526 L378 604 Q280 620 182 604 Z', label: [280, 574] },
  'Rear Bumper': {
    path: 'M164 618 H396 L391 652 Q390 664 378 664 H182 Q170 664 169 652 Z',
    label: [280, 642],
  },
};

function makePanels() {
  const panels = [];

  for (const [name, shape] of Object.entries(MIDDLE)) {
    panels.push({ name, ...shape, isMirrored: false });
  }
  for (const [name, shape] of Object.entries(LEFT_SIDE)) {
    panels.push({ name, ...shape, isMirrored: false });
    panels.push({
      name: name.replace('Left', 'Right'),
      path: shape.path,
      label: [DIAGRAM_SIZE.width - shape.label[0], shape.label[1]],
      isMirrored: true,
    });
  }
  return panels;
}

export const DIAGRAM_PANELS = makePanels();

// Windows, lights and wheels. Both: the mirrored copy is drawn too, with Right in its name. A shape
// without a name is only drawn, because no check belongs to it.
export const DIAGRAM_GLASS = [
  {
    name: 'Front Windshield',
    path: 'M174 202 Q280 178 386 202 L368 272 Q280 262 192 272 Z',
    label: [280, 232],
    isBoth: false,
  },
  {
    name: 'Rear Windshield',
    path: 'M194 460 Q280 470 366 460 L380 520 Q280 534 180 520 Z',
    label: [280, 495],
    isBoth: false,
  },
  {
    name: 'Left Side Glass',
    path: 'M112 224 H143 Q152 270 154 322 H112 Z',
    label: [133, 273],
    isBoth: true,
  },
  {
    name: 'Left Side Glass',
    path: 'M112 346 H154 Q154 396 149 432 H124 Q112 432 112 420 Z',
    label: [133, 390],
    isBoth: true,
  },
];
export const DIAGRAM_LIGHTS = [
  { path: 'M172 42 H216 L222 56 H164 Z', isBoth: true },
  {
    name: 'Left Headlight',
    path: 'M106 59 Q118 62 126 72 L134 98 Q116 92 106 59 Z',
    label: [121, 80],
    isBoth: true,
  },
  { path: 'M164 618 H222 L216 632 H167 Z', isBoth: true },
  {
    name: 'Left Taillight',
    path: 'M128 602 Q140 580 146 558 Q126 570 112 612 Z',
    label: [130, 590],
    isBoth: true,
  },
];
export const DIAGRAM_WHEELS = [
  { name: 'Front Left Tyre', x: 62, y: 136 },
  { name: 'Rear Left Tyre', x: 62, y: 526 },
  { name: 'Front Right Tyre', x: 498, y: 136 },
  { name: 'Rear Right Tyre', x: 498, y: 526 },
];

// Every part of the car picture that has a check, to click on: [{ name, kind, label, ... }].
// A panel, glass or light has a path (isMirrored: drawn on the right side); a wheel has x and y.
function makeParts() {
  const parts = DIAGRAM_PANELS.map((panel) => ({ ...panel, kind: 'panel' }));
  const shapes = [
    ...DIAGRAM_GLASS.map((shape) => ({ ...shape, kind: 'glass' })),
    ...DIAGRAM_LIGHTS.map((shape) => ({ ...shape, kind: 'light' })),
  ];

  for (const shape of shapes) {
    if (!shape.name) continue;
    parts.push({ ...shape, isMirrored: false });
    if (shape.isBoth) {
      parts.push({
        ...shape,
        name: shape.name.replace('Left', 'Right'),
        label: [DIAGRAM_SIZE.width - shape.label[0], shape.label[1]],
        isMirrored: true,
      });
    }
  }
  for (const wheel of DIAGRAM_WHEELS) {
    parts.push({ ...wheel, kind: 'wheel', label: [wheel.x, wheel.y], isMirrored: false });
  }
  return parts;
}

export const DIAGRAM_PARTS = makeParts();

// The codes an inspector may write at the start of a body panel's remark.
export const DAMAGE_CODES = {
  A1: 'Small scratch',
  A2: 'Scratch',
  A3: 'Big scratch',
  U1: 'Small dent',
  U2: 'Dent',
  U3: 'Big dent',
  B1: 'Small dent with scratch (size like a thumb)',
  B2: 'Dent with scratch (size like the flat of the hand)',
  B3: 'Big dent with scratch (size like an elbow)',
  P: 'Paint marked or repainted',
};

const CODE_PATTERN = /^(A[1-3]|U[1-3]|B[1-3]|P)\b[\s:,-]*/;

// The panels with a fault, by name: { code, details, result }. A fault without a code gets "!".
export function findPanelMarks(results) {
  const panelNames = new Set(DIAGRAM_PANELS.map((panel) => panel.name));
  const marks = {};

  for (const item of results) {
    const isFault = [INSPECTION_RESULT.FAIR, INSPECTION_RESULT.POOR].includes(item.result);
    if (!isFault || !panelNames.has(item.name)) continue;

    const remarks = item.remarks ?? '';
    const code = remarks.match(CODE_PATTERN)?.[1] ?? null;
    marks[item.name] = {
      code: code ?? '!',
      details: remarks.replace(CODE_PATTERN, '') || (code ? DAMAGE_CODES[code] : null),
      result: item.result,
    };
  }
  return marks;
}

// What the inspector found on every part with a check: { name: { result, words, code, details } }.
// words: what the check says for the answer, such as "Dent or repaint".
export function findPartStatuses(results) {
  const partNames = new Set(DIAGRAM_PARTS.map((part) => part.name));
  const statuses = {};

  for (const item of results) {
    if (!partNames.has(item.name)) continue;

    const remarks = item.remarks ?? '';
    const code = remarks.match(CODE_PATTERN)?.[1] ?? null;
    statuses[item.name] = {
      result: item.result,
      words: describeResult(item),
      code: code,
      details: remarks.replace(CODE_PATTERN, '') || (code ? DAMAGE_CODES[code] : null),
    };
  }
  return statuses;
}

// Reports written before the body panels were on the checklist have no car picture.
export function hasPanelChecks(results) {
  const panelNames = new Set(DIAGRAM_PANELS.map((panel) => panel.name));
  return results.some((item) => panelNames.has(item.name));
}
