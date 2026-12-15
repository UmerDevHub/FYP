import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';

const WAIT_MS = 250;

export default function SearchField({ label, placeholder, value, onSearch }) {
  const [text, setText] = useState(value);
  const sent = useRef(value);

  // The search was changed somewhere else, for example by "Clear filters".
  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    const wanted = text.trim();
    if (wanted === sent.current) return undefined;
    const timer = setTimeout(() => {
      sent.current = wanted;
      onSearch(wanted);
    }, WAIT_MS);
    return () => clearTimeout(timer);
  }, [text, onSearch]);

  return (
    <div className="ws-search w-full sm:w-80">
      <MagnifyingGlassIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
      <input
        type="text"
        inputMode="search"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="min-w-0 flex-1 self-stretch bg-transparent text-(length:--ws-text) outline-none!"
      />
      {text && (
        <button
          type="button"
          aria-label="Clear the search"
          onClick={() => setText('')}
          className="ws-icon-button -mr-1.5 size-7!"
        >
          <XIcon aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </div>
  );
}
