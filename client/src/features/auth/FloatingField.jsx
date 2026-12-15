import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';

export default function FloatingField({ label, type = 'text', hint, error, example, ...input }) {
  const id = useId();
  const noteId = `${id}-note`;
  const [isShown, setIsShown] = useState(false);
  const isPassword = type === 'password';
  const note = error ?? hint;

  return (
    <div>
      <div className="auth-field">
        <input
          id={id}
          type={isPassword && isShown ? 'text' : type}
          placeholder={example ?? ' '}
          aria-invalid={Boolean(error)}
          aria-describedby={note ? noteId : undefined}
          className={`site-input ${isPassword ? 'pr-12' : ''}`}
          {...input}
        />
        <label htmlFor={id}>{label}</label>
        {isPassword && (
          <button
            type="button"
            aria-label={isShown ? 'Hide password' : 'Show password'}
            onClick={() => setIsShown(!isShown)}
            className="auth-field-eye"
          >
            {isShown ? (
              <EyeOff aria-hidden="true" className="size-[18px]" />
            ) : (
              <Eye aria-hidden="true" className="size-[18px]" />
            )}
          </button>
        )}
      </div>
      {note && (
        <p
          id={noteId}
          className={`mt-1.5 flex items-start gap-1.5 text-[12.5px] leading-snug ${
            error ? 'text-fail' : 'text-muted'
          }`}
        >
          {error && <AlertCircle aria-hidden="true" className="mt-px size-3.5 shrink-0" />}
          <span>{note}</span>
        </p>
      )}
    </div>
  );
}
