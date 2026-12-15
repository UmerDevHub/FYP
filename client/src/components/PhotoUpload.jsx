import { LIMITS } from '@v360/shared/constants';
import { useState } from 'react';
import { FormError } from './staff/FormParts.jsx';
import { Button, Field } from './ui.jsx';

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
          setFileInputKey(fileInputKey + 1);
        },
      },
    );
  }

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-control border border-dashed border-muted p-4">
      <label className="flex cursor-pointer flex-col gap-2 text-[13px] font-semibold text-petrol">
        <span>Photo (JPG or PNG, at most {LIMITS.MAX_PHOTO_SIZE_MB} MB)</span>
        <input
          key={fileInputKey}
          type="file"
          accept="image/jpeg,image/png"
          onChange={(event) => setFile(event.target.files[0] ?? null)}
          className="block w-full cursor-pointer rounded-xl border border-line bg-white px-3 py-2 text-[13px] font-normal text-ink file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-petrol-tint file:px-3 file:py-1.5 file:text-[12.5px] file:font-semibold file:text-petrol hover:file:brightness-95"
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
        <div className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-petrol">
          <div className="flex justify-between">
            <span>Sending the photo</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-line/60">
            <div
              className="h-full rounded-full bg-petrol transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
      <FormError error={uploadPhoto.error} />
      <Button
        variant="secondary"
        disabled={!file}
        isBusy={uploadPhoto.isPending}
        onClick={sendPhoto}
        className="w-full sm:w-auto sm:self-start"
      >
        {uploadPhoto.isPending ? 'Uploading…' : buttonLabel}
      </Button>
    </div>
  );
}
