import { zodResolver } from '@hookform/resolvers/zod';
import { sellRequestSchema } from '@v360/shared/schemas';
import { Car, MapPinned, Tags } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { Notice, PageError, PageLoading } from '../../components/site/parts.jsx';
import { useMyDetails } from '../account/accountHooks.js';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { CarInfoBox, ContactBox } from './SellFormFields.jsx';
import { useBranches, useSendSellRequest } from './sellHooks.js';

const STEPS = [
  { Icon: Car, text: 'Enter Your Car Information' },
  { Icon: Tags, text: 'Enter Your Selling Price' },
  { Icon: MapPinned, text: 'Bring It to Our Branch' },
];

function StepsBand() {
  return (
    <section className="mt-7 border-y border-line bg-white px-4 py-8 text-center max-sm:mt-0 max-sm:border-t-0 max-sm:py-6">
      <h1 className="font-heading text-[28px] leading-tight font-bold text-petrol max-sm:text-[23px]">
        Sell your Car With 3 Easy &amp; Simple Steps!
      </h1>
      <p className="mt-1 text-[16px] text-petrol">It&rsquo;s free and takes less than a minute</p>
      <ol className="mt-6 flex justify-center gap-5 max-sm:mt-5 max-sm:gap-2">
        {STEPS.map((step) => {
          const Icon = step.Icon;
          return (
            <li
              key={step.text}
              className="flex items-center gap-2.5 max-sm:w-1/3 max-sm:flex-col max-sm:text-[13px]"
            >
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-plate-tint text-plate">
                <Icon aria-hidden="true" className="size-8" strokeWidth={1.5} />
              </span>
              {step.text}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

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

  let buttonText = 'Submit & Continue';
  if (sendSellRequest.isPending) {
    buttonText = 'Sending…';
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
        <CarInfoBox
          branches={branches.data}
          register={register}
          errors={errors}
          watch={watch}
          setValue={setValue}
        />
        <ContactBox myDetails={myDetails.data} />

        {sendSellRequest.isError && !sendSellRequest.error.details && (
          <Notice>{sendSellRequest.error.message}</Notice>
        )}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={sendSellRequest.isPending}
            className="site-btn site-btn-accent min-h-[43px] rounded-[5px] uppercase max-sm:w-full"
          >
            {buttonText}
          </button>
        </div>
      </form>
    </>
  );
}
