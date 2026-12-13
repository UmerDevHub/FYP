import { zodResolver } from '@hookform/resolvers/zod';
import { sellRequestSchema } from '@v360/shared/schemas';
import { Car, CircleChevronDown, CircleChevronUp, MapPinned, Smartphone, Tags } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import {
  FormBox,
  FormRow,
  Notice,
  PageError,
  PageLoading,
  PrefixInput,
} from '../../components/site/parts.jsx';
import { formatPkr } from '../../lib/format.js';
import { useMyDetails } from '../account/accountHooks.js';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useBranches, useSendSellRequest } from './sellHooks.js';

const STEPS = [
  { Icon: Car, text: 'Enter Your Car Information' },
  { Icon: Tags, text: 'Enter Your Selling Price' },
  { Icon: MapPinned, text: 'Bring It to Our Branch' },
];

// The makes people sell most. They are offered while typing; any other make can be typed too.
const COMMON_MAKES = [
  'Toyota',
  'Suzuki',
  'Honda',
  'Kia',
  'Hyundai',
  'Daihatsu',
  'Nissan',
  'Mitsubishi',
  'Changan',
  'MG',
  'Haval',
  'Proton',
  'Mercedes Benz',
  'BMW',
  'Audi',
];

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1980 + 2 }, (_, place) => THIS_YEAR + 1 - place);

const SUGGESTIONS = [
  'Bumper-to-Bumper Original',
  'Like New',
  'Authorized Workshop Maintained',
  'Minor Accidental Car',
  'Complete Service History',
  'Fresh Import',
  'Price Negotiable',
  'First Owner',
  'New Tyres',
  'Alloy Rims',
  'Original Documents Available',
  'Token Tax Paid',
];
const FIRST_SUGGESTIONS = 7;
const DESCRIPTION_LENGTH = 1000;

function StepsBand() {
  return (
    <section className="mt-7 border-y border-line bg-white px-4 py-8 text-center max-sm:mt-0 max-sm:border-t-0 max-sm:py-6">
      <h1 className="font-heading text-[28px] leading-tight font-bold text-petrol max-sm:text-[23px]">
        Sell your Car With 3 Easy &amp; Simple Steps!
      </h1>
      <p className="mt-1 text-[16px] text-petrol">It&rsquo;s free and takes less than a minute</p>
      <ol className="mt-6 flex justify-center gap-5 max-sm:mt-5 max-sm:gap-2">
        {STEPS.map(({ Icon, text }) => (
          <li
            key={text}
            className="flex items-center gap-2.5 max-sm:w-1/3 max-sm:flex-col max-sm:text-[13px]"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-plate-tint text-plate">
              <Icon aria-hidden="true" className="size-8" strokeWidth={1.5} />
            </span>
            {text}
          </li>
        ))}
      </ol>
    </section>
  );
}

// The round buttons under the description. A click writes the words into it.
function Suggestions({ onAdd }) {
  const [isOpen, setIsOpen] = useState(false);
  const shown = isOpen ? SUGGESTIONS : SUGGESTIONS.slice(0, FIRST_SUGGESTIONS);
  const Arrow = isOpen ? CircleChevronUp : CircleChevronDown;

  return (
    <div className="border border-t-0 border-line">
      <div className="px-2.5 pt-2 pb-4">
        <p>You can also use these suggestions</p>
        <ul className="mt-3 flex flex-wrap gap-x-1.5 gap-y-2.5">
          {shown.map((text) => (
            <li key={text}>
              <button
                type="button"
                onClick={() => onAdd(text)}
                className="min-h-8 cursor-pointer rounded-full border-2 border-plate px-4 text-plate hover:bg-plate-tint max-sm:min-h-11"
              >
                {text}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 border-t border-line hover:text-plate"
      >
        {isOpen ? 'Show Fewer Suggestions' : 'Show More Suggestions'}
        <Arrow aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

// FR-CU-11: branch, car, mileage, the price the customer expects and a description.
export default function SellYourCarPage() {
  const navigate = useNavigate();
  const branches = useBranches();
  const myDetails = useMyDetails();
  const sendSellRequest = useSendSellRequest();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(sellRequestSchema),
    defaultValues: {
      branchId: '',
      make: '',
      model: '',
      year: '',
      mileageKm: '',
      expectedPrice: '',
      description: '',
    },
  });

  if (branches.isPending) return <PageLoading />;
  if (branches.isError) return <PageError query={branches} />;

  function sendForm(form) {
    sendSellRequest.mutate(form, {
      onSuccess: (answer) => {
        const message = `Sell request sent. Your request number is ${answer.data.id}.`;
        navigate('/my-requests', { state: { message } });
      },
      onError: (error) => showServerFieldErrors(error, setError),
    });
  }

  const description = watch('description');
  const price = Number(watch('expectedPrice'));
  const selectClass = (value) => `site-input ${value ? '' : 'text-[#757575]'}`;

  function addSuggestion(text) {
    const longer = description.trim() ? `${description.trim()}, ${text}` : text;
    if (longer.length <= DESCRIPTION_LENGTH) setValue('description', longer);
  }

  return (
    <>
      <title>Sell your car | AK Motors</title>
      <StepsBand />

      <form
        onSubmit={handleSubmit(sendForm)}
        noValidate
        className="site-container space-y-[30px] pt-[30px] pb-10 max-sm:space-y-4 max-sm:pt-4"
      >
        <FormBox title="Car Information" note="(All fields marked with * are mandatory)">
          <FormRow
            label="Branch"
            isRequired
            error={errors.branchId?.message}
            tip="Choose the branch you want to bring the car to."
          >
            {(field) => (
              <select
                {...field}
                className={selectClass(watch('branchId'))}
                {...register('branchId')}
              >
                <option value="">City / Branch</option>
                {branches.data.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.city}, {branch.name}
                  </option>
                ))}
              </select>
            )}
          </FormRow>
          <FormRow label="Model Year" isRequired error={errors.year?.message}>
            {(field) => (
              <select {...field} className={selectClass(watch('year'))} {...register('year')}>
                <option value="">Year</option>
                {YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            )}
          </FormRow>
          <FormRow label="Make" isRequired error={errors.make?.message}>
            {(field) => (
              <>
                <input
                  {...field}
                  list="common-makes"
                  placeholder="Make, for example Toyota"
                  className="site-input"
                  {...register('make')}
                />
                <datalist id="common-makes">
                  {COMMON_MAKES.map((make) => (
                    <option key={make} value={make} />
                  ))}
                </datalist>
              </>
            )}
          </FormRow>
          <FormRow
            label="Car Info"
            isRequired
            error={errors.model?.message}
            tip="Write the model and the version, for example Corolla GLi."
          >
            {(field) => (
              <input
                {...field}
                placeholder="Model/Version"
                className="site-input"
                {...register('model')}
              />
            )}
          </FormRow>
          <FormRow
            label="Mileage (km)"
            isRequired
            error={errors.mileageKm?.message}
            tip="Write the number that the odometer shows. We check it at the inspection."
          >
            {(field) => (
              <PrefixInput
                prefix="KM"
                inputMode="numeric"
                placeholder="Mileage"
                {...field}
                {...register('mileageKm')}
              />
            )}
          </FormRow>
          <FormRow
            label="Price (Rs.)"
            isRequired
            error={errors.expectedPrice?.message}
            hint={price > 0 ? formatPkr(price) : undefined}
            tip="Please enter a realistic price to get a quick answer."
          >
            {(field) => (
              <PrefixInput
                prefix="PKR"
                inputMode="numeric"
                placeholder="Price"
                {...field}
                {...register('expectedPrice')}
              />
            )}
          </FormRow>
          <FormRow label="Car Description" error={errors.description?.message} isWide>
            {(field) => (
              <div>
                <p className="mb-1 flex items-center justify-end gap-4 text-[11.5px] md:-mt-3">
                  <span>
                    Remaining Characters <b>{DESCRIPTION_LENGTH - description.length}</b>
                  </span>
                  <button
                    type="button"
                    onClick={() => setValue('description', '')}
                    className="cursor-pointer py-1 font-heading text-[13px] font-bold text-plate hover:underline max-sm:min-h-11 max-sm:px-2"
                  >
                    Reset
                  </button>
                </p>
                <textarea
                  {...field}
                  rows={6}
                  maxLength={DESCRIPTION_LENGTH}
                  placeholder={
                    'Describe Your car:\nExample: Alloy rim, first owner, genuine parts, maintained by authorized workshop, excellent mileage, original paint etc.'
                  }
                  className="site-input block rounded-b-none"
                  {...register('description')}
                />
                <Suggestions onAdd={addSuggestion} />
              </div>
            )}
          </FormRow>
        </FormBox>

        <FormBox title="Contact Information">
          <FormRow label="Name">
            {(field) => (
              <input
                {...field}
                readOnly
                value={myDetails.data?.name ?? ''}
                className="site-input bg-[#f7f7f7]"
              />
            )}
          </FormRow>
          <FormRow
            label="Mobile Number"
            TipIcon={Smartphone}
            tip={
              <span>
                The branch calls this number.{' '}
                <Link to="/account" className="site-link">
                  Change it in your profile
                </Link>{' '}
                when it is wrong.
              </span>
            }
          >
            {(field) => (
              <input
                {...field}
                readOnly
                value={myDetails.data?.phone ?? ''}
                className="site-input bg-[#f7f7f7]"
              />
            )}
          </FormRow>
        </FormBox>

        {sendSellRequest.isError && !sendSellRequest.error.details && (
          <Notice>{sendSellRequest.error.message}</Notice>
        )}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={sendSellRequest.isPending}
            className="site-btn site-btn-accent min-h-[43px] rounded-[5px] uppercase max-sm:w-full"
          >
            {sendSellRequest.isPending ? 'Sending…' : 'Submit & Continue'}
          </button>
        </div>
      </form>
    </>
  );
}
