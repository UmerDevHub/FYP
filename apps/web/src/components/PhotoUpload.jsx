import { LIMITS } from '@v360/shared/constants';
import { useState } from 'react';
import { Button, Field } from './ui.jsx';

// Sends one photo and shows the progress. uploadPhoto is the mutation that sends it to its address.
export default function PhotoUpload({
  uploadPhoto,
  hasCaption = false,
  buttonLabel = 'Add photo',
}) {
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [progress, setProgress] = useState(0);
  const [fileInputKey, setFileInputKey] = useState(0);

  function sendPhoto() {
    setProgress(0);
    uploadPhoto.mutate(
      { file, caption, onProgress: setProgress },
      {
        onSuccess: () => {
          setFile(null);
          setCaption('');
          // A new key empties the file box.
          setFileInputKey(fileInputKey + 1);
        },
      },
    );
  }

  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
      <label className="flex flex-col gap-1 font-semibold">
        Photo (JPG or PNG, at most {LIMITS.MAX_PHOTO_SIZE_MB} MB)
        <input
          key={fileInputKey}
          type="file"
          accept="image/jpeg,image/png"
          onChange={(event) => setFile(event.target.files[0] ?? null)}
          className="min-h-target font-normal"
        />
      </label>
      {hasCaption && (
        <Field
          label="Caption (optional)"
          hint="For example: Dent on the rear bumper."
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
        />
      )}
      {uploadPhoto.isPending && (
        <label className="flex flex-col gap-1 text-small">
          Sending the photo: {progress}%
          <progress value={progress} max="100" className="w-full" />
        </label>
      )}
      {uploadPhoto.isError && (
        <p role="alert" className="font-semibold text-fail">
          {uploadPhoto.error.message}
        </p>
      )}
      <Button
        variant="secondary"
        disabled={!file}
        isBusy={uploadPhoto.isPending}
        onClick={sendPhoto}
      >
        {buttonLabel}
      </Button>
    </div>
  );
}
