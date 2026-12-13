// Simple line drawings of the body types, for the browse tiles. Each is 96 by 44.
const SHAPES = {
  sedan: {
    body: 'M5 33 L4 24 Q5 19 14 18 L27 8 Q31 5 38 5 H52 Q59 5 65 9 L75 18 Q89 19 91 24 L92 33 Z',
    windows: 'M22 18 L31 11 Q34 9 38 9 H46 V18 Z M50 18 V9 Q57 9 62 12 L69 18 Z',
    wheels: [23, 73],
  },
  hatchback: {
    body: 'M7 33 L6 23 Q7 18 10 15 L19 7 Q22 5 28 5 H47 Q54 5 60 9 L71 18 Q86 19 88 24 L89 33 Z',
    windows: 'M17 18 L24 10 Q26 9 29 9 H41 V18 Z M45 18 V9 Q52 9 57 12 L65 18 Z',
    wheels: [23, 72],
  },
  suv: {
    body: 'M6 33 V16 L12 5 Q13 3 16 3 H55 Q60 3 63 7 L72 17 Q87 18 89 23 V33 Z',
    windows: 'M13 17 L17 8 H30 V17 Z M34 17 V8 H46 V17 Z M50 17 V8 H55 Q58 8 60 10 L66 17 Z',
    wheels: [22, 73],
  },
  van: {
    body: 'M6 33 V7 Q6 3 10 3 H58 Q64 3 68 8 L77 19 Q88 20 89 25 V33 Z',
    windows: 'M11 18 V8 H26 V18 Z M30 18 V8 H45 V18 Z M49 18 V8 H58 Q62 8 64 11 L70 18 Z',
    wheels: [22, 73],
  },
  pickup: {
    body: 'M4 33 V18 H40 L45 6 Q46 4 49 4 H60 Q64 4 67 8 L74 18 Q89 19 91 24 V33 Z',
    windows: 'M46 18 L49 9 H58 Q61 9 63 11 L68 18 Z',
    wheels: [21, 74],
  },
};

export default function CarOutline({ body = 'sedan', className = 'h-11 w-24' }) {
  const shape = SHAPES[body];
  return (
    <svg
      viewBox="0 0 96 44"
      aria-hidden="true"
      className={className}
      fill="#f6f6f6"
      stroke="#8c8c8c"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d={shape.body} />
      <path d={shape.windows} fill="#ffffff" strokeWidth="1.2" />
      {shape.wheels.map((x) => (
        <circle key={x} cx={x} cy="34" r="6.5" fill="#ffffff" />
      ))}
    </svg>
  );
}
