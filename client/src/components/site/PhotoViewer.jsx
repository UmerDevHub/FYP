import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

const ARROW =
  'absolute top-1/2 flex h-[70px] w-14 -translate-y-1/2 cursor-pointer items-center justify-center bg-black/40 text-white hover:bg-black/70';

// The photos over the whole screen. place: the photo to show, or null when the viewer is closed.
// The browser's own <dialog> keeps the focus inside and closes on Escape.
export default function PhotoViewer({ photos, place, onMove, onClose, carName }) {
  const dialogRef = useRef(null);
  const isOpen = place !== null;
  const photo = photos[place];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function step(direction) {
    onMove((place + direction + photos.length) % photos.length);
  }

  function handleKey(event) {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onKeyDown={handleKey}
      aria-label={`${carName} photos`}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 text-white"
    >
      {photo && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-4 py-3">
            <p aria-live="polite" className="text-[14px]">
              {place + 1} / {photos.length}
              {photo.caption && <span className="ml-3 text-white/75">{photo.caption}</span>}
            </p>
            <button
              type="button"
              aria-label="Close photos"
              onClick={onClose}
              className="flex size-11 cursor-pointer items-center justify-center hover:text-[#f08a4b]"
            >
              <X aria-hidden="true" className="size-7" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-6">
            <img
              src={photo.src}
              alt={photo.caption ?? `${carName}, photo ${place + 1} of ${photos.length}`}
              className="max-h-full max-w-full object-contain"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => step(-1)}
                  className={`${ARROW} left-0`}
                >
                  <ChevronLeft aria-hidden="true" className="size-9" strokeWidth={3} />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => step(1)}
                  className={`${ARROW} right-0`}
                >
                  <ChevronRight aria-hidden="true" className="size-9" strokeWidth={3} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
