import { zodResolver } from '@hookform/resolvers/zod';
import { changePasswordSchema, updateMeSchema } from '@v360/shared/schemas';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router';
import LoadingText from '../../components/LoadingText.jsx';
import { EmptyBox, FormBox, FormRow, Notice } from '../../components/site/parts.jsx';
import { useChangePassword, useMyDetails, useUpdateMyDetails } from './accountHooks.js';

// The button of a form stands under the fields, not under their labels.
function SaveRow({ mutation, savedText, children }) {
  return (
    <div className="space-y-4 md:ml-[240px] md:w-[354px]">
      {mutation.isSuccess && <Notice tone="pass">{savedText}</Notice>}
      {mutation.isError && <Notice>{mutation.error.message}</Notice>}
      <button
        type="submit"
        disabled={mutation.isPending}
        className="site-btn site-btn-accent max-sm:w-full"
      >
        {mutation.isPending ? 'Saving…' : children}
      </button>
    </div>
  );
}

// FR-AU-05: only the name and phone can change. The e-mail is shown, not edited.
function DetailsForm({ details }) {
  const updateDetails = useUpdateMyDetails();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(updateMeSchema),
    defaultValues: { name: details.name, phone: details.phone ?? '' },
  });

  return (
    <form onSubmit={handleSubmit((form) => updateDetails.mutate(form))} noValidate>
      <FormBox title="Edit Profile" note="(All fields marked with * are mandatory)">
        <FormRow label="Full Name" isRequired error={errors.name?.message}>
          {(field) => (
            <input {...field} autoComplete="name" className="site-input" {...register('name')} />
          )}
        </FormRow>
        <FormRow label="Email" tip="Your email is your login. It cannot be changed here.">
          {(field) => (
            <input {...field} readOnly value={details.email} className="site-input bg-[#f7f7f7]" />
          )}
        </FormRow>
        <FormRow
          label="Mobile Number"
          isRequired
          error={errors.phone?.message}
          tip="Enter a mobile number with format 03XXXXXXXXX. The branch calls you on this number."
        >
          {(field) => (
            <input
              {...field}
              type="tel"
              autoComplete="tel"
              className="site-input"
              {...register('phone')}
            />
          )}
        </FormRow>
        <SaveRow mutation={updateDetails} savedText="Your details are saved.">
          Save Changes
        </SaveRow>
      </FormBox>
    </form>
  );
}

function PasswordInput(inputProps) {
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;
  return (
    <div className="relative">
      <input type={isShown ? 'text' : 'password'} className="site-input pr-12" {...inputProps} />
      <button
        type="button"
        aria-label={isShown ? 'Hide password' : 'Show password'}
        aria-pressed={isShown}
        onClick={() => setIsShown(!isShown)}
        className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center text-muted hover:text-plate"
      >
        <Icon aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}

function PasswordForm() {
  const changePassword = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(changePasswordSchema) });

  function sendForm(form) {
    changePassword.mutate(form, {
      onSuccess: () => reset({ oldPassword: '', newPassword: '' }),
    });
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate>
      <FormBox title="Change Password">
        <FormRow label="Current Password" isRequired error={errors.oldPassword?.message}>
          {(field) => (
            <PasswordInput
              {...field}
              autoComplete="current-password"
              {...register('oldPassword')}
            />
          )}
        </FormRow>
        <FormRow
          label="New Password"
          isRequired
          error={errors.newPassword?.message}
          tip="At least 8 characters, with a letter and a number."
        >
          {(field) => (
            <PasswordInput {...field} autoComplete="new-password" {...register('newPassword')} />
          )}
        </FormRow>
        <SaveRow
          mutation={changePassword}
          savedText="Your password is changed. Other devices are logged out."
        >
          Change Password
        </SaveRow>
      </FormBox>
    </form>
  );
}

// The profile of a customer. The menu link "Change Password" opens it at the second form.
export default function MyProfilePage() {
  const myDetails = useMyDetails();
  const { hash } = useLocation();
  const passwordBox = useRef(null);
  const isLoaded = myDetails.isSuccess;

  useEffect(() => {
    if (isLoaded && hash === '#password') passwordBox.current.scrollIntoView();
  }, [isLoaded, hash]);

  if (myDetails.isPending) return <LoadingText>Loading your details.</LoadingText>;
  if (myDetails.isError) {
    return (
      <EmptyBox message="We could not load your details.">
        <button
          type="button"
          onClick={() => myDetails.refetch()}
          className="site-btn site-btn-accent"
        >
          Try Again
        </button>
      </EmptyBox>
    );
  }

  return (
    <>
      <title>My profile | AK Motors</title>
      <h1 className="sr-only">My Profile</h1>
      <DetailsForm details={myDetails.data} />
      <div ref={passwordBox} className="mt-[30px] scroll-mt-4 max-sm:mt-4">
        <PasswordForm />
      </div>
    </>
  );
}
