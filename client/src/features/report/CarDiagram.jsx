import {
  DAMAGE_CODES,
  DIAGRAM_LIGHTS,
  DIAGRAM_PANELS,
  DIAGRAM_PARTS,
  DIAGRAM_SIZE,
  findPanelMarks,
  findPartStatuses,
} from '@v360/shared/carDiagram';
import { useState } from 'react';
import ResultMark from '../../components/ResultMark.jsx';
import Switch from './Switch.jsx';

const MIRROR = `matrix(-1 0 0 1 ${DIAGRAM_SIZE.width} 0)`;
const SMALL_CODES = ['A1', 'U1', 'B1'];
const FILLS = { fair: '#ffe3c8', poor: '#ffc9c9' };
const PLAIN_FILLS = { panel: '#ffffff', glass: '#dcecf0', light: '#f7b25a', wheel: '#ffffff' };

function PlainLights() {
  return DIAGRAM_LIGHTS.filter((light) => !light.name).map((light) => (
    <g key={light.path} fill={PLAIN_FILLS.light} stroke="#4a4a4a">
      <path d={light.path} />
      <path d={light.path} transform={MIRROR} />
    </g>
  ));
}

function PartInfo({ name, status }) {
  if (!name) {
    return <p className="text-muted">Click a part of the car to see its condition.</p>;
  }
  return (
    <div role="status" className="site-box p-4 print:hidden">
      <h3 className="font-heading text-[16px] font-bold text-petrol">{name}</h3>
      {status ? (
        <>
          <p className="mt-2">
            <ResultMark result={status.result} />
          </p>
          <p className="mt-2">{status.words}</p>
          {status.details && <p className="mt-1 text-muted">{status.details}</p>}
        </>
      ) : (
        <p className="mt-2 text-muted">This part was not checked in this report.</p>
      )}
    </div>
  );
}

export default function CarDiagram({ results }) {
  const [showSmall, setShowSmall] = useState(false);
  const [pinnedName, setPinnedName] = useState(null);
  const [hoveredName, setHoveredName] = useState(null);
  const marks = findPanelMarks(results);
  const statuses = findPartStatuses(results);
  const marked = DIAGRAM_PANELS.filter((panel) => marks[panel.name]);
  const isSmall = (panel) => SMALL_CODES.includes(marks[panel.name].code);
  const smallCount = marked.filter(isSmall).length;
  const shownName = hoveredName ?? pinnedName;

  // A panel with a small mark looks fine until the switch is on.
  function getFill(part) {
    const result = statuses[part.name]?.result;
    const isHiddenMark = part.kind === 'panel' && marks[part.name] && isSmall(part) && !showSmall;
    return FILLS[result] && !isHiddenMark ? FILLS[result] : PLAIN_FILLS[part.kind];
  }

  const wheels = DIAGRAM_PARTS.filter((part) => part.kind === 'wheel');
  const others = DIAGRAM_PARTS.filter((part) => part.kind !== 'wheel');

  return (
    <section className="break-inside-avoid">
      <div className="flex items-start justify-between gap-4 max-sm:flex-col">
        <div>
          <h2 className="site-heading">Exterior Condition</h2>
          <p className="mt-2.5 text-[15px] text-muted print:hidden">
            * Click a part of the car to see its condition.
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
        <svg
          viewBox={`0 0 ${DIAGRAM_SIZE.width} ${DIAGRAM_SIZE.height}`}
          role="group"
          aria-label="The car from above. Every part can be opened."
          data-print-colours
          className="w-full overflow-visible"
          strokeWidth="1.4"
          strokeLinejoin="round"
        >
          {[...wheels, ...others].map((part) => {
            const mark = marks[part.name];
            const isActive = part.name === shownName;
            const props = {
              role: 'button',
              tabIndex: 0,
              'aria-label': part.name,
              'aria-pressed': part.name === pinnedName,
              fill: getFill(part),
              stroke: isActive ? 'var(--color-plate)' : '#4a4a4a',
              strokeWidth: isActive ? 3 : undefined,
              // On paper every mark has its colour, also the hidden small ones.
              style: mark && { '--mark-fill': FILLS[mark.result] },
              className: `cursor-pointer outline-none ${mark ? 'print:fill-(--mark-fill)' : ''}`,
              onMouseEnter: () => setHoveredName(part.name),
              onMouseLeave: () => setHoveredName(null),
              onFocus: () => setHoveredName(part.name),
              onBlur: () => setHoveredName(null),
              onClick: () => setPinnedName(part.name === pinnedName ? null : part.name),
              onKeyDown: (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setPinnedName(part.name === pinnedName ? null : part.name);
                }
              },
            };
            if (part.kind === 'wheel') {
              return <circle key={part.name} cx={part.x} cy={part.y} r="36" {...props} />;
            }
            return (
              <path
                key={`${part.name}-${part.path}`}
                d={part.path}
                transform={part.isMirrored ? MIRROR : undefined}
                {...props}
              />
            );
          })}
          <PlainLights />
          {marked.map((panel) => {
            const mark = marks[panel.name];
            const [x, y] = panel.label;
            return (
              <text
                key={panel.name}
                x={x}
                y={y + 7}
                textAnchor="middle"
                stroke="none"
                pointerEvents="none"
                className={`fill-plate text-[20px] font-bold ${
                  isSmall(panel) && !showSmall ? 'hidden print:inline' : ''
                }`}
              >
                {mark.code}
              </text>
            );
          })}
        </svg>

        <div className="space-y-4">
          <PartInfo name={shownName} status={statuses[shownName]} />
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
                <b>{marks[panel.name].code}</b> {panel.name}:{' '}
                {marks[panel.name].details ?? 'a fault'}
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
