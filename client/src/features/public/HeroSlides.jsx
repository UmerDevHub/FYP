import { ArrowRight, Pause, Play, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import civic from '../../assets/hero-civic.webp';
import crown from '../../assets/hero-crown.webp';
import { useBranches } from '../sell/sellHooks.js';
import { useCars } from './publicHooks.js';

// How long one slide stays.
const SLIDE_MS = 6000;

// The two headlines read as one sentence: find the car you love, then buy it with trust.
// Keep them about the same length. To add a car, cut its picture out and add an entry here.
const SLIDES = [
  {
    lines: ['Find the car', 'you love.'],
    text: 'Read the full inspection report before you visit.',
    image: civic,
    name: 'Honda Civic',
    colour: 'Black',
  },
  {
    lines: ['Then buy it', 'with trust.'],
    text: 'Every car has a 24-point report, faults included.',
    image: crown,
    name: 'Toyota Crown',
    colour: 'White',
  },
];

// 'is-active' comes in, 'is-leaving' goes out, any other slide stays hidden. See index.css.
function stateOf(index, current, previous) {
  if (index === current) return 'is-active';
  if (index === previous) return 'is-leaving';
  return '';
}

function Numbers() {
  const total = useCars({ page: 1, limit: 1 }).data?.meta.total;
  const branches = useBranches().data?.length;
  const numbers = [
    { value: total, label: 'Cars for sale' },
    { value: 24, label: 'Point inspection' },
    { value: branches, label: 'Branches' },
  ];

  return (
    <dl className="mt-10 flex divide-x divide-petrol/15">
      {numbers.map(({ value, label }) => (
        <div key={label} className="flex flex-col-reverse px-5 first:pl-0 last:pr-0 sm:px-9">
          <dt className="text-[13px] text-muted sm:text-[14px]">{label}</dt>
          <dd className="font-heading text-[28px] font-extrabold text-petrol sm:text-[34px]">
            {value ?? '–'}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// A large headline on the left and a large car on the right, changing together.
export default function HeroSlides() {
  const [slide, setSlide] = useState({ current: 0, previous: null });
  const [isPlaying, setIsPlaying] = useState(true);
  const { current, previous } = slide;

  function show(index) {
    if (index !== current) setSlide({ current: index, previous: current });
  }

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setTimeout(
      () => setSlide({ current: (current + 1) % SLIDES.length, previous: current }),
      SLIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [current, isPlaying]);

  return (
    <div className="hero-motion grid items-center gap-6 lg:min-h-[600px] lg:grid-cols-[5fr_6fr] lg:gap-0">
      <div className="relative z-10">
        <h1 className="sr-only">AK Motors: inspected used cars</h1>
        <p className="mb-6 inline-flex items-center gap-2.5 rounded-lg bg-[#fde4d1] px-4 py-2.5 text-[14px] font-semibold text-petrol sm:text-[15px]">
          <ShieldCheck aria-hidden="true" className="size-5 fill-plate text-white" />
          24-point inspected used cars
        </p>
        {/* All texts share one cell, so nothing below moves when they change. */}
        <div className="grid">
          {SLIDES.map((item, index) => (
            <div
              key={item.name}
              aria-hidden={index !== current}
              className={`slide-text col-start-1 row-start-1 ${stateOf(index, current, previous)}`}
            >
              <p className="font-heading text-[42px] leading-[1.08] font-extrabold tracking-[-0.03em] text-petrol sm:text-[64px] xl:text-[72px]">
                {item.lines.map((line) => (
                  // The line slides up from behind this box.
                  <span key={line} className="block overflow-hidden pb-1">
                    <span className="slide-line block">{line}</span>
                  </span>
                ))}
              </p>
              <p className="slide-sub mt-5 max-w-[440px] text-[18px] leading-relaxed text-muted sm:text-[21px]">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/cars"
            className="inline-flex min-h-14 items-center gap-3 rounded-lg bg-plate px-8 text-[16px] font-bold text-white transition-[filter] hover:brightness-95"
          >
            Browse cars
            <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          <Link
            to="/sell"
            className="inline-flex min-h-14 items-center rounded-lg border border-plate bg-white px-8 text-[16px] font-bold text-petrol transition-colors hover:bg-plate hover:text-white"
          >
            Sell your car
          </Link>
        </div>

        <Numbers />
      </div>

      <div className="relative flex min-h-[260px] flex-col justify-center sm:min-h-[380px] mt-10 lg:mt-0 lg:min-h-[600px] xl:-mr-14">
        {/* The orange circle gives both a black and a white car something to stand out from. The
            two shadows are the soft rings around it. */}
        <div
          aria-hidden="true"
          className="hero-circle absolute top-1/2 left-1/2 aspect-square w-[82%] max-w-[540px] -translate-x-[45%] -translate-y-[49%] rounded-full bg-linear-to-b from-[#f9700f] to-[#ffa759] shadow-[0_0_0_20px_rgb(249_112_15_/_0.13),0_0_0_40px_rgb(249_112_15_/_0.06)] sm:shadow-[0_0_0_44px_rgb(249_112_15_/_0.13),0_0_0_92px_rgb(249_112_15_/_0.06)]"
        />
        <div className="relative grid">
          {SLIDES.map((item, index) => (
            <div
              key={item.name}
              aria-hidden={index !== current}
              className={`slide-car col-start-1 row-start-1 ${stateOf(index, current, previous)}`}
            >
              <img
                src={item.image}
                alt={`${item.colour} ${item.name}`}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                className="w-full max-w-[800px]"
              />
            </div>
          ))}
        </div>

        <div className="relative mt-4 flex items-center justify-center gap-1">
          {SLIDES.map((item, index) => (
            <button
              key={item.name}
              type="button"
              aria-label={`Show ${item.name}`}
              aria-current={index === current}
              onClick={() => show(index)}
              className="flex h-8 min-w-6 cursor-pointer items-center justify-center"
            >
              <span
                className={`block h-2.5 overflow-hidden rounded-full ${
                  index === current ? 'w-7 bg-plate/30' : 'w-2.5 bg-petrol/20'
                }`}
              >
                {/* Fills while the slide is on the screen. */}
                {index === current && (
                  <span
                    className="slide-progress block h-full bg-plate"
                    style={{
                      animationDuration: `${SLIDE_MS}ms`,
                      animationPlayState: isPlaying ? 'running' : 'paused',
                    }}
                  />
                )}
              </span>
            </button>
          ))}
          <button
            type="button"
            aria-label={isPlaying ? 'Pause the slides' : 'Play the slides'}
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted hover:text-petrol"
          >
            {isPlaying ? (
              <Pause aria-hidden="true" className="size-4" />
            ) : (
              <Play aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
