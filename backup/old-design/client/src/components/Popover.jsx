import { useEffect, useRef, useState } from 'react';

// A button that opens a small panel under it. A click outside, Escape or a choice closes it.
export default function Popover({ label, buttonClassName, button, align = 'right', children }) {
  const [isOpen, setIsOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleClick(event) {
      if (!box.current.contains(event.target)) setIsOpen(false);
    }
    function handleKey(event) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={buttonClassName}
      >
        {button}
      </button>
      {isOpen && (
        <div
          className={`ws-card absolute top-full z-30 mt-2 min-w-52 p-1.5 shadow-lg ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          {children(() => setIsOpen(false))}
        </div>
      )}
    </div>
  );
}

export const POPOVER_ITEM =
  'flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-petrol hover:bg-petrol-tint';
