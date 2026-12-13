import {
  DAMAGE_CODES,
  DIAGRAM_GLASS,
  DIAGRAM_LIGHTS,
  DIAGRAM_PANELS,
  DIAGRAM_SIZE,
  DIAGRAM_WHEELS,
  findPanelMarks,
} from '@v360/shared/carDiagram';
import { useState } from 'react';
import Switch from './Switch.jsx';

const MIRROR = `matrix(-1 0 0 1 ${DIAGRAM_SIZE.width} 0)`;
const SMALL_CODES = ['A1', 'U1', 'B1'];
const FILLS = { fair: '#ffe3c8', poor: '#ffc9c9' };

// Windows and lights: the shape, and the same shape on the other side of the car.
function Shapes({ shapes, fill }) {
  return shapes.map((shape) => (
    <g key={shape.path} fill={fill} stroke="#4a4a4a">
      <path d={shape.path} />
      {shape.isBoth && <path d={shape.path} transform={MIRROR} />}
    </g>
  ));
}

function describeMark(panelName, mark) {
  return `${panelName}: ${mark.details ?? 'a fault'}`;
}

// The note under a code must not run off the edge of the picture.
function getNoteShift(x) {
  if (x < 140) return '-translate-x-6';
  if (x > 420) return '-translate-x-[85%]';
  return '-translate-x-1/2';
}

// The car picture with a code on every panel that has a mark. Small marks are shown after a click
// on the switch. The same marks are in a list, for screen readers and for the printed report.
export default function CarDiagram({ results }) {
  const [showSmall, setShowSmall] = useState(false);
  const [activeName, setActiveName] = useState(null);
  const marks = findPanelMarks(results);
  const marked = DIAGRAM_PANELS.filter((panel) => marks[panel.name]);
  const isSmall = (panel) => SMALL_CODES.includes(marks[panel.name].code);
  const smallCount = marked.filter(isSmall).length;
  const active = marked.find((panel) => panel.name === activeName);

  return (
    <section className="break-inside-avoid">
      <div className="flex items-start justify-between gap-4 max-sm:flex-col">
        <div>
          <h2 className="site-heading">Exterior Condition</h2>
          <p className="mt-2.5 text-[15px] text-muted print:hidden">
            * Point at or tap a code to see the details.
          </p>
        </div>
        <Switch
          label="Show Minor Scratches / Dents"
          isOn={showSmall}
          onChange={setShowSmall}
          className="w-[280px] border border-line px-2.5 py-2 font-heading text-[13px] font-bold max-sm:w-full print:hidden"
        />
      </div>

      <div className="mt-5 grid grid-cols-[440px_1fr] gap-8 max-sm:grid-cols-1 print:grid-cols-[300px_1fr]">
        <div className="relative w-full">
          <svg
            viewBox={`0 0 ${DIAGRAM_SIZE.width} ${DIAGRAM_SIZE.height}`}
            role="group"
            aria-label="The car from above with the marks on its body"
            data-print-colours
            className="w-full overflow-visible"
            strokeWidth="1.4"
            strokeLinejoin="round"
          >
            {DIAGRAM_WHEELS.map((wheel) => (
              <circle
                key={`${wheel.x}-${wheel.y}`}
                cx={wheel.x}
                cy={wheel.y}
                r="36"
                fill="#ffffff"
                stroke="#4a4a4a"
              />
            ))}
            {DIAGRAM_PANELS.map((panel) => {
              const mark = marks[panel.name];
              const isShown = mark && (showSmall || !isSmall(panel));
              return (
                <path
                  key={panel.name}
                  d={panel.path}
                  transform={panel.isMirrored ? MIRROR : undefined}
                  fill={isShown ? FILLS[mark.result] : '#ffffff'}
                  // On paper every mark has its colour, also the hidden small ones.
                  style={mark && { '--mark-fill': FILLS[mark.result] }}
                  className={mark ? 'print:fill-(--mark-fill)' : undefined}
                  stroke="#4a4a4a"
                />
              );
            })}
            <Shapes shapes={DIAGRAM_GLASS} fill="#dcecf0" />
            <Shapes shapes={DIAGRAM_LIGHTS} fill="#f7b25a" />
            {marked.map((panel) => {
              const mark = marks[panel.name];
              const isHidden = isSmall(panel) && !showSmall;
              const [x, y] = panel.label;
              return (
                <g
                  key={panel.name}
                  role="button"
                  tabIndex={0}
                  aria-label={`${mark.code}, ${describeMark(panel.name, mark)}`}
                  className={`cursor-pointer ${isHidden ? 'hidden print:inline' : ''}`}
                  onMouseEnter={() => setActiveName(panel.name)}
                  onMouseLeave={() => setActiveName(null)}
                  onFocus={() => setActiveName(panel.name)}
                  onBlur={() => setActiveName(null)}
                  onClick={() => setActiveName(panel.name)}
                >
                  <circle cx={x} cy={y} r="26" fill="transparent" />
                  <text
                    x={x}
                    y={y + 7}
                    textAnchor="middle"
                    stroke="none"
                    className="fill-plate text-[20px] font-bold"
                  >
                    {mark.code}
                  </text>
                </g>
              );
            })}
          </svg>
          {active && (
            <p
              role="status"
              style={{
                left: `${(active.label[0] / DIAGRAM_SIZE.width) * 100}%`,
                top: `${((active.label[1] + 18) / DIAGRAM_SIZE.height) * 100}%`,
              }}
              className={`pointer-events-none absolute z-10 w-max max-w-[220px] rounded-[3px] bg-petrol px-3 py-2 text-[13px] text-white print:hidden ${getNoteShift(active.label[0])}`}
            >
              {describeMark(active.name, marks[active.name])}
            </p>
          )}
        </div>

        <div>
          {marked.length === 0 && <p>The inspector found no marks on the body.</p>}
          {smallCount > 0 && !showSmall && (
            <p className="text-muted print:hidden">
              {smallCount === 1
                ? '1 minor mark is hidden.'
                : `${smallCount} minor marks are hidden.`}
            </p>
          )}
          <ul className="sr-only space-y-1.5 print:not-sr-only">
            {marked.map((panel) => (
              <li key={panel.name}>
                <b>{marks[panel.name].code}</b> {describeMark(panel.name, marks[panel.name])}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h3 className="mt-6 font-heading text-[18px] font-bold text-ink">Legend</h3>
      <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-1 text-[15px] max-sm:grid-cols-1 print:mt-2 print:text-[12px]">
        {Object.entries(DAMAGE_CODES).map(([code, meaning]) => (
          <div key={code} className="flex">
            <dt className="w-7 shrink-0 font-heading font-bold text-petrol">{code}:</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
