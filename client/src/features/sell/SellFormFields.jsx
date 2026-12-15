import { CircleChevronDown, CircleChevronUp, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { FormBox, FormRow, PrefixInput } from '../../components/site/formParts.jsx';
import { MODEL_YEARS } from '../../lib/carOptions.js';
import { formatPkr } from '../../lib/format.js';

const DESCRIPTION_LENGTH = 1000;

// Offered while typing; any other make can be typed too.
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

// A select that still shows its first line ("Year") is grey.
function getSelectClass(value) {
  let classes = 'site-input';
  if (!value) {
    classes += ' text-[#757575]';
  }
  return classes;
}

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

// The round buttons under the description. A click adds the words to it.
function SuggestionButtons({ onAdd }) {
  const [isOpen, setIsOpen] = useState(false);

  let shown = SUGGESTIONS.slice(0, FIRST_SUGGESTIONS);
  let Arrow = CircleChevronDown;
  let toggleText = 'Show More Suggestions';
  if (isOpen) {
    shown = SUGGESTIONS;
    Arrow = CircleChevronUp;
    toggleText = 'Show Fewer Suggestions';
  }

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
        {toggleText}
        <Arrow aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

function DescriptionField({ register, errors, watch, setValue }) {
  const description = watch('description');

  function addSuggestion(text) {
    const oldText = description.trim();
    let longer = text;
    if (oldText) {
      longer = `${oldText}, ${text}`;
    }
    if (longer.length <= DESCRIPTION_LENGTH) {
      setValue('description', longer);
    }
  }

  return (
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
          <SuggestionButtons onAdd={addSuggestion} />
        </div>
      )}
    </FormRow>
  );
}

export function CarInfoBox({ branches, register, errors, watch, setValue }) {
  const price = Number(watch('expectedPrice'));
  let priceHint;
  if (price > 0) {
    priceHint = formatPkr(price);
  }

  return (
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
            className={getSelectClass(watch('branchId'))}
            {...register('branchId')}
          >
            <option value="">City / Branch</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.city}, {branch.name}
              </option>
            ))}
          </select>
        )}
      </FormRow>
      <FormRow label="Model Year" isRequired error={errors.year?.message}>
        {(field) => (
          <select {...field} className={getSelectClass(watch('year'))} {...register('year')}>
            <option value="">Year</option>
            {MODEL_YEARS.map((year) => (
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
        hint={priceHint}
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
      <DescriptionField register={register} errors={errors} watch={watch} setValue={setValue} />
    </FormBox>
  );
}

// The name and the number come from the account. They are shown, not edited.
export function ContactBox({ myDetails }) {
  let name = '';
  let phone = '';
  if (myDetails) {
    name = myDetails.name;
    if (myDetails.phone) {
      phone = myDetails.phone;
    }
  }

  return (
    <FormBox title="Contact Information">
      <FormRow label="Name">
        {(field) => <input {...field} readOnly value={name} className="site-input bg-[#f7f7f7]" />}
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
        {(field) => <input {...field} readOnly value={phone} className="site-input bg-[#f7f7f7]" />}
      </FormRow>
    </FormBox>
  );
}
