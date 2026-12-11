import { Building2, CarFront, ClipboardCheck, Handshake, MapPin } from 'lucide-react';
import branchShowroom2 from '../../assets/branch-showroom-2.jpg';
import branchShowroom3 from '../../assets/branch-showroom-3.jpg';
import sellCar from '../../assets/hero-crown.webp';
import { Link } from 'react-router';
import ScrollReveal from '../../components/ScrollReveal.jsx';
import { useBranches } from '../sell/sellHooks.js';

const BRANCH_PHOTOS = [
  { src: branchShowroom3, pos: 'object-center' },
  { src: branchShowroom2, pos: 'object-center' },
  { src: branchShowroom3, pos: 'object-[15%_50%]' },
];

const SELL_STEPS = [
  {
    Icon: CarFront,
    title: 'Tell us about your car',
    text: 'Send the make, model, mileage and the price you expect.',
  },
  {
    Icon: ClipboardCheck,
    title: 'Bring it to the branch',
    text: 'If we accept your request, drive it to the branch you chose.',
  },
  {
    Icon: Handshake,
    title: 'We inspect and list it',
    text: 'After the manager approves it, your car goes on sale.',
  },
];

export function SellSteps() {
  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-page px-4 sm:px-8 lg:px-12">
        <ScrollReveal>
          <div className="grid overflow-hidden rounded-3xl border border-[#f6dfca] bg-white lg:grid-cols-[1fr_1.05fr]">
            <div className="flex flex-col items-start bg-linear-to-br from-[#fff1e3] to-[#ffd9b5] p-6 sm:p-10">
              <h2 className="text-[28px] leading-tight font-extrabold tracking-tight text-balance text-petrol sm:text-[36px]">
                Sell your car to us
              </h2>
              <p className="mt-2 max-w-[38ch] text-ink">
                It takes about two minutes, and there is nothing to pay to send a request.
              </p>
              <Link
                to="/sell"
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-plate px-8 font-heading text-[15px] font-bold text-white transition-[filter] hover:brightness-95 sm:w-auto"
              >
                Sell your car
              </Link>
              <img
                src={sellCar}
                alt=""
                loading="lazy"
                className="mx-auto mt-6 w-full max-w-[420px] drop-shadow-[0_18px_14px_rgb(0_0_0_/_0.18)] lg:mt-auto lg:pt-6"
              />
            </div>

            <ol className="flex flex-col justify-center gap-4 p-5 sm:p-10">
              {SELL_STEPS.map(({ Icon, title, text }, index) => (
                <li
                  key={title}
                  className="flex items-start gap-4 rounded-2xl border border-[#f6dfca] bg-[#fffaf5] p-4 sm:p-5"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-plate text-white">
                    <Icon aria-hidden="true" className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-bold text-petrol">
                      {index + 1}. {title}
                    </h3>
                    <p className="mt-1 text-[14.5px] leading-snug text-muted">{text}</p>
                  </div>
                </li>
              ))}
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
