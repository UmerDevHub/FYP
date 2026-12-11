import { INSPECTION_RESULT } from '@v360/shared/constants';
import {
  Activity,
  Armchair,
  Car,
  ChevronDown,
  CircleDot,
  Cog,
  Disc,
  Printer,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import ResultMark, { RESULT_LOOKS } from '../../components/ResultMark.jsx';
import { resolveCarGalleryPhotos } from '../../lib/carPhoto.js';
import { formatDate, formatMileage } from '../../lib/format.js';
import { groupByCategory } from '../../lib/groupByCategory.js';

function pickCategoryIcon(name) {
  const lower = name.toLowerCase();
  if (lower.includes('engine')) return Cog;
  if (lower.includes('trans')) return Activity;
  if (lower.includes('brake')) return Disc;
  if (lower.includes('susp')) return ShieldCheck;
  if (lower.includes('elect')) return Zap;
  if (lower.includes('inter')) return Armchair;
  if (lower.includes('tyre') || lower.includes('tire') || lower.includes('wheel')) return CircleDot;
  return Car;
}

export function computeScore(results) {
  const applicable = results.filter((item) => item.result !== INSPECTION_RESULT.NOT_APPLICABLE);
  const goodCount = applicable.filter((item) => item.result === INSPECTION_RESULT.GOOD).length;
  const scorePct = applicable.length > 0 ? Math.round((goodCount / applicable.length) * 100) : 0;
  return { applicableCount: applicable.length, goodCount, scorePct };
}

export function scoreStroke(scorePct) {
  if (scorePct >= 75) return 'stroke-pass';
  if (scorePct >= 50) return 'stroke-amber';
  return 'stroke-fail';
}

export function ScoreRing({ results, size = 'md' }) {
  const { applicableCount, goodCount, scorePct } = computeScore(results);
  const radius = size === 'lg' ? 48 : 28;
  const box = size === 'lg' ? 116 : 68;
  const center = box / 2;
  const strokeWidth = size === 'lg' ? 10 : 6;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (scorePct / 100) * circumference;

  return (
    <div className="flex flex-col items-center text-center">
      <div className={`relative ${size === 'lg' ? 'size-28' : 'size-17'}`}>
        <svg viewBox={`0 0 ${box} ${box}`} className="size-full -rotate-90" aria-hidden="true">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="stroke-line/55"
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className={scoreStroke(scorePct)}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={`font-heading leading-none font-extrabold text-petrol ${
              size === 'lg' ? 'text-[26px]' : 'text-[16px]'
            }`}
          >
            {scorePct}%
          </span>
        </div>
      </div>
      {size === 'lg' && (
        <p className="mt-2 text-[12.5px] font-bold text-petrol">
          {goodCount} of {applicableCount} checks good
        </p>
      )}
    </div>
  );
}

// Public car detail inspection report matching the dashboard card + full printable checklist.
export default function CarDetailReport({ car, report }) {
  const [showFullChecklist, setShowFullChecklist] = useState(false);
  const { results } = report;
  const categories = groupByCategory(results);
  const inspectionPhotos = car ? resolveCarGalleryPhotos({ ...car, photos: report.photos }) : [];

  const countGood = results.filter((item) => item.result === INSPECTION_RESULT.GOOD).length;
  const countFair = results.filter((item) => item.result === INSPECTION_RESULT.FAIR).length;
  const countPoor = results.filter((item) => item.result === INSPECTION_RESULT.POOR).length;
  const countNa = results.filter((item) => item.result === INSPECTION_RESULT.NOT_APPLICABLE).length;

  const documentsText = report.documentsVerified ? 'Documents verified' : 'Documents not checked';

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.05)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div>
          <h2 className="font-heading text-[22px] font-bold text-petrol sm:text-[24px]">
            Inspection report
          </h2>
          {/* The outer box clips the divider of the first item on each line, so a wrapped
              line never starts with a stray bar. */}
          <div className="mt-1 overflow-hidden">
            <p className="-ml-3.25 flex flex-wrap gap-y-1 text-[13px] text-muted [&>span]:border-l [&>span]:border-line [&>span]:px-3">
              <span>Inspected on {formatDate(report.inspectedAt)}</span>
              <span className="tabular-nums">{formatMileage(report.mileageKm)}</span>
              <span>{documentsText}</span>
              {report.inspectorName && <span>Inspector: {report.inspectorName}</span>}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-pass/10 px-2.5 py-1 text-[12.5px] font-semibold text-pass tabular-nums">
            {countGood} Good
          </span>
          <span className="inline-flex items-center rounded-md bg-amber-tint px-2.5 py-1 text-[12.5px] font-semibold text-warn tabular-nums">
            {countFair} Fair
          </span>
          <span className="inline-flex items-center rounded-md bg-fail/10 px-2.5 py-1 text-[12.5px] font-semibold text-fail tabular-nums">
            {countPoor} Poor
          </span>
          {countNa > 0 && (
            <span className="inline-flex items-center rounded-md bg-paper px-2.5 py-1 text-[12.5px] font-semibold text-muted tabular-nums">
              {countNa} N/A
            </span>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="ml-1 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[13px] font-semibold text-petrol transition-colors hover:bg-petrol-tint print:hidden"
          >
            <Printer aria-hidden="true" className="size-4" />
            Print report
          </button>
        </div>
      </div>

      <div className="mt-6 grid items-center gap-6 lg:grid-cols-[150px_1fr]">
        <div className="flex justify-center">
          <ScoreRing results={results} size="lg" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categories.map((group) => {
            const Icon = pickCategoryIcon(group.category);
            const applicable = group.items.filter(
              (item) => item.result !== INSPECTION_RESULT.NOT_APPLICABLE,
            );
            const good = applicable.filter((item) => item.result === INSPECTION_RESULT.GOOD).length;

            return (
              <div key={group.category} className="rounded-xl border border-line bg-paper/45 p-3.5">
                <div className="flex items-start gap-2">
                  <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-petrol" />
                  <p className="font-heading text-[14px] leading-snug font-bold text-petrol">
                    {group.category}
                  </p>
                </div>
                <div
                  role="list"
                  aria-label={`${group.category} checks`}
                  className="mt-2.5 flex gap-1"
                >
                  {group.items.map((item) => {
                    const look = RESULT_LOOKS[item.result];
                    const checkLabel = `${item.name}: ${look.label}`;
                    return (
                      <span
                        key={item.id}
                        role="listitem"
                        title={checkLabel}
                        aria-label={checkLabel}
                        className={`h-2 flex-1 rounded-full ${look.bar}`}
                      />
                    );
                  })}
                </div>
                <p className="mt-1.5 text-right text-[12px] font-semibold text-muted">
                  {good} of {applicable.length} Good
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-6 border-t border-line pt-5 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h3 className="font-heading text-[16px] font-bold text-petrol">Damage and repaint</h3>
          <div className="mt-2 rounded-lg border border-amber/45 bg-amber-tint/60 p-4 text-[14px] text-ink">
            {report.damageNotes || 'The inspector wrote no damage notes.'}
          </div>
        </div>

        {inspectionPhotos.length > 0 && (
          <div>
            <h3 className="font-heading text-[16px] font-bold text-petrol">Inspection Photos</h3>
            <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {inspectionPhotos.map((photo) => (
                <li key={photo.id}>
                  <img
                    src={photo.src ?? `/api/uploads/${photo.filePath}`}
                    alt={photo.caption ?? 'Inspection photo'}
                    loading="lazy"
                    className="aspect-[16/10] w-full rounded-lg border border-line object-cover"
                  />
                  {photo.caption && <p className="mt-1 text-[12px] text-muted">{photo.caption}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <button
          type="button"
          aria-expanded={showFullChecklist}
          onClick={() => setShowFullChecklist((open) => !open)}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-[13.5px] font-bold text-petrol hover:underline print:hidden"
        >
          <span>
            {showFullChecklist
              ? 'Hide full checklist'
              : `View full ${results.length}-point checklist`}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${showFullChecklist ? 'rotate-180' : ''}`}
          />
        </button>

        <div className={`${showFullChecklist ? 'mt-4 block' : 'hidden'} print:mt-4 print:block`}>
          <div className="gap-8 md:columns-2">
            {categories.map((group) => (
              <section key={group.category} className="break-inside-avoid pb-6">
                <h4 className="font-heading text-[15px] font-bold text-petrol">{group.category}</h4>
                <ul className="mt-2 divide-y divide-line border-y border-line">
                  {group.items.map((item) => (
                    <li key={item.id} className="py-2">
                      <div className="flex justify-between gap-4 text-[13.5px]">
                        <span className="font-medium text-ink">{item.name}</span>
                        <ResultMark result={item.result} />
                      </div>
                      {item.remarks && (
                        <p className="mt-0.5 text-[12px] text-muted">{item.remarks}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
