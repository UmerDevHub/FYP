import { ArrowRight, Pause, Play, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import civic from '../../assets/hero-civic.webp';
import crown from '../../assets/hero-crown.webp';
import { useBranches } from '../sell/sellHooks.js';
import { useCars } from './publicHooks.js';

// How long one slide stays.
const SLIDE_MS = 6000;

// A finger must move this far sideways to change the slide.
const SWIPE_PX = 40;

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
    { value: total, label: 'cars for sale' },
    { value: 24, label: 'point inspection' },
    { value: branches, label: 'branches' },
  ];

  return (
    <dl className="order-3 mt-6 flex justify-between divide-x sm:justify-start lg:mt-8 divide-petrol/20">
      {numbers.map(({ value, label }) => (
        <div
          key={label}
          className="flex flex-col-reverse pr-4 pl-4 first:pl-0 last:pr-0 sm:pr-9 sm:pl-7"
        >
          <dt className="text-[13px] leading-snug whitespace-nowrap text-muted sm:text-[14px]">
            {label}
          </dt>
          <dd className="text-[23px] leading-[1.15] font-bold text-petrol sm:text-[26px]">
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

  const touchX = useRef(0);
  function endSwipe(event) {
    const moved = event.changedTouches[0].clientX - touchX.current;
    if (Math.abs(moved) < SWIPE_PX) return;
    show((current + (moved < 0 ? 1 : -1) + SLIDES.length) % SLIDES.length);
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
    // Fills the first screen below the 72px header, so the search box starts after a scroll. On a
    // phone the car comes between the text and the buttons: "contents" lets them share one column.
    <div className="hero-motion relative isolate flex min-h-[calc(100svh-96px)] flex-col justify-center lg:min-h-[max(min(37.5vw,540px),calc(100svh-72px))] lg:flex-row lg:items-center lg:justify-start">
      <div className="contents lg:relative lg:z-10 lg:block lg:w-[40%] lg:py-6">
        <h1 className="sr-only">AK Motors: inspected used cars</h1>
        <p className="mb-5 inline-flex items-center self-start gap-3 rounded-xl bg-[#fbe2cb] py-2 pr-5 pl-4 text-[14px] font-semibold text-petrol sm:text-[15px]">
          <ShieldCheck
            aria-hidden="true"
            className="size-5 fill-plate text-plate [&>path:last-child]:fill-none [&>path:last-child]:stroke-white"
          />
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
              <p className="font-heading text-[min(11vw,62px)] leading-[0.99] font-extrabold tracking-[-0.03em] whitespace-nowrap text-petrol lg:text-[min(5vw,72px)]">
                {item.lines.map((line) => (
                  // The line slides up from behind this box. The extra room below is for "y".
                  <span key={line} className="-mb-[0.2em] block overflow-hidden pb-[0.2em]">
                    <span className="slide-line block">{line}</span>
                  </span>
                ))}
              </p>
              <p className="slide-sub mt-6 max-w-[18.5em] text-[17px] leading-[1.25] text-muted sm:text-[20px] lg:text-[clamp(17px,1.4vw,20px)]">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        <div className="order-2 grid grid-cols-2 gap-3 sm:flex sm:gap-[18px] lg:mt-7">
          <Link
            to="/cars"
            className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap sm:gap-3.5 rounded-[10px] bg-plate px-4 sm:px-6 text-[15px] font-semibold text-white transition-[filter] hover:brightness-95"
          >
            Browse cars
            <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          <Link
            to="/sell"
            className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-[10px] border border-plate bg-white px-4 sm:px-6 text-[15px] font-semibold text-petrol transition-colors hover:bg-plate hover:text-white"
          >
            Sell your car
          </Link>
        </div>

        <Numbers />
      </div>

      {/* The size of this box is the size of the car picture. The rings, the circle and the dots
          are placed in percent of it, so the whole drawing scales as one. */}
      <div
        onTouchStart={(event) => {
          touchX.current = event.touches[0].clientX;
        }}
        onTouchEnd={endSwipe}
        className="relative -z-10 order-1 mx-auto mt-[9vw] mb-[17vw] w-full touch-pan-y sm:w-[85%] lg:absolute lg:z-0 lg:top-1/2 lg:right-0 lg:m-0 lg:w-[54%] lg:-translate-y-1/2"
      >
        <div
          aria-hidden="true"
          className="absolute top-[39%] left-[56.6%] aspect-square w-[95%] -translate-1/2 rounded-full bg-linear-110 from-[#fd7f1f]/9 from-30% to-[#fd7f1f]/0 to-80%"
        />
        <div
          aria-hidden="true"
          className="absolute top-[55.6%] left-[56.6%] aspect-square w-[77%] -translate-1/2 rounded-full bg-[#fd7f1f]/10"
        />
        {/* The orange circle gives both a black and a white car something to stand out from. */}
        <div
          aria-hidden="true"
          className="absolute top-[55%] left-[53.7%] aspect-square w-[67.1%] -translate-1/2 rounded-full bg-linear-to-b from-[#fd7c1a] via-[#fe8a31] via-75% to-[#fdac68]"
        />
        <div className="relative grid">
          {SLIDES.map((item, index) => (
            <div
              key={item.name}
              aria-hidden={index !== current}
              className={`slide-car relative col-start-1 row-start-1 ${stateOf(index, current, previous)}`}
            >
              {/* The soft shadow on the ground. */}
              <div
                aria-hidden="true"
                className="absolute bottom-[5%] left-0 h-[9%] w-[97%] rounded-[50%] bg-[#3a1a00]/35 blur-lg"
              />
              <img
                src={item.image}
                alt={`${item.colour} ${item.name}`}
                width="1200"
                height="526"
                fetchPriority={index === 0 ? 'high' : 'auto'}
                className="relative w-full mask-[linear-gradient(#000_95%,transparent)]"
              />
            </div>
          ))}
        </div>

        <div className="absolute top-[115%] left-[52.9%] flex -translate-1/2 items-center">
          {SLIDES.map((item, index) => (
            <button
              key={item.name}
              type="button"
              aria-label={`Show ${item.name}`}
              aria-current={index === current}
              onClick={() => show(index)}
              className="flex h-11 min-w-8 cursor-pointer lg:h-8 lg:min-w-7 items-center justify-center"
            >
              <span
                className={`block h-3 rounded-full ${index === current ? 'w-[18px] bg-plate' : 'w-3 bg-[#e3d3c3]'}`}
              />
            </button>
          ))}
          {/* Shows only when reached with the keyboard. */}
          <button
            type="button"
            aria-label={isPlaying ? 'Pause the slides' : 'Play the slides'}
            onClick={() => setIsPlaying(!isPlaying)}
            className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:left-full focus-visible:p-2"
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
