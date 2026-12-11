import { Building2, CarFront, ClipboardCheck, Handshake, MapPin } from 'lucide-react';
import branchShowroom2 from '../../assets/branch-showroom-2.jpg';
import branchShowroom3 from '../../assets/branch-showroom-3.jpg';
import { Link } from 'react-router';
import ScrollReveal from '../../components/ScrollReveal.jsx';
import { useBranches } from '../sell/sellHooks.js';

const SELL_STEP_ICONS = [CarFront, ClipboardCheck, Handshake];

const BRANCH_PHOTOS = [
  { src: branchShowroom3, pos: 'object-center' },
  { src: branchShowroom2, pos: 'object-center' },
  { src: branchShowroom3, pos: 'object-[15%_50%]' },
];

// Selling really is a sequence, so the steps sit inside a clean tinted banner.
export function SellSteps() {
  const steps = [
    'Tell us about the car and the price you expect.',
    'If we accept, bring it to the branch.',
    'We inspect it. If the manager approves it, we list it for sale.',
  ];

  return (
    <section className="py-6 sm:py-8">
      <div className="mx-auto max-w-page px-4 sm:px-8 lg:px-12">
        <ScrollReveal>
          <div className="rounded-2xl border border-line/80 bg-[#f1efec] p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-heading text-[22px] leading-tight font-bold text-petrol sm:text-[24px]">
                  Sell your car to us
                </h2>
                <p className="mt-1 text-[14px] text-muted">Three steps from request to listing.</p>
              </div>
              <Link
                to="/sell"
                className="inline-flex min-h-target w-full items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-ink shadow-2xs transition-[filter,scale] hover:brightness-95 active:scale-[0.99] sm:w-auto"
              >
                Sell your car
              </Link>
            </div>

            <ol className="mt-6 grid gap-5 sm:grid-cols-3">
              {steps.map((step, place) => {
                const StepIcon = SELL_STEP_ICONS[place];
                return (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-petrol">
                      <StepIcon aria-hidden="true" className="size-[18px]" />
                    </span>
                    <p className="pt-1.5 text-[14.5px] leading-snug text-ink">
                      <span className="font-semibold text-petrol">{place + 1}. </span>
                      {step}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export function Branches() {
  const branches = useBranches();
  if (!branches.isSuccess) return null;

  return (
    <section className="pt-6 pb-14 sm:pt-8 sm:pb-16">
      <div className="mx-auto max-w-page px-4 sm:px-8 lg:px-12">
        <h2 className="font-heading text-[22px] font-bold tracking-tight text-petrol sm:text-[24px]">
          Visit a branch
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.data.map((branch, index) => {
            const photo = BRANCH_PHOTOS[index % BRANCH_PHOTOS.length];
            return (
              <li key={branch.id}>
                <ScrollReveal delay={Math.min(index * 60, 240)} className="h-full">
                  <div className="flex h-full items-center justify-between gap-3 overflow-hidden rounded-xl border border-line bg-white pl-4">
                    <div className="min-w-0 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <MapPin aria-hidden="true" className="size-4 shrink-0 text-petrol" />
                        <p className="font-heading text-[17px] leading-tight font-bold text-petrol">
                          {branch.city}
                        </p>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-muted">
                        <Building2
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-petrol/70"
                        />
                        <span>{branch.name}</span>
                      </p>
                    </div>
                    <img
                      src={photo.src}
                      alt=""
                      loading="lazy"
                      width="144"
                      height="80"
                      className={`h-20 w-32 shrink-0 object-cover [mask-image:linear-gradient(to_right,transparent,black_32%)] sm:w-36 ${photo.pos}`}
                    />
                  </div>
                </ScrollReveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
