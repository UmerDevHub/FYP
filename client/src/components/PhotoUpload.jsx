import { LIMITS } from '@v360/shared/constants';
import { AlertCircle, Camera, Upload } from 'lucide-react';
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
    <div className="mt-4 flex flex-col gap-3 rounded-xl border-2 border-dashed border-line bg-paper/45 p-4">
      <label className="flex cursor-pointer flex-col gap-2 text-[13px] font-semibold text-petrol">
        <span className="flex items-center gap-2">
          <Camera aria-hidden="true" className="size-4 shrink-0 text-petrol" />
          <span>Photo (JPG or PNG, at most {LIMITS.MAX_PHOTO_SIZE_MB} MB)</span>
        </span>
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
          placeholder="Add caption…"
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
      {uploadPhoto.isError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3 py-2 text-[13px] font-semibold text-fail"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{uploadPhoto.error.message}</span>
        </div>
      )}
      <Button
        variant="secondary"
        disabled={!file}
        isBusy={uploadPhoto.isPending}
        onClick={sendPhoto}
        className="w-full sm:w-auto sm:self-start"
      >
        <Upload aria-hidden="true" className="size-4 shrink-0" />
        <span>{uploadPhoto.isPending ? 'Uploading…' : buttonLabel}</span>
      </Button>
    </div>
  );
}
