import { Camera, CarFront, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// Cover photo first with arrow buttons, counter badge, swipe support, and fullscreen lightbox.
export default function CarGallery({ photos, carName }) {
  const [activePlace, setActivePlace] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (!isFullscreen) return undefined;
    function handleKey(event) {
      if (event.key === 'Escape') setIsFullscreen(false);
      if (event.key === 'ArrowLeft' && photos.length > 1) {
        setActivePlace((prev) => (prev - 1 + photos.length) % photos.length);
      }
      if (event.key === 'ArrowRight' && photos.length > 1) {
        setActivePlace((prev) => (prev + 1) % photos.length);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFullscreen, photos.length]);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-lg bg-[#f1efec]/70 text-muted print:hidden">
        <CarFront aria-hidden="true" className="size-10 text-petrol/35" />
        <p className="text-[14px] font-semibold text-petrol/75">Photos coming soon</p>
      </div>
    );
  }

  function showPrev() {
    setActivePlace((prev) => (prev - 1 + photos.length) % photos.length);
  }

  function showNext() {
    setActivePlace((prev) => (prev + 1) % photos.length);
  }

  function handleTouchStart(event) {
    touchStartX.current = event.touches[0].clientX;
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null || photos.length <= 1) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) showPrev();
    else showNext();
  }

  const currentPhoto = photos[activePlace] ?? photos[0];
  const photoSrc = (photo) => photo.src ?? `/api/uploads/${photo.filePath}`;

  return (
    <div className="print:hidden">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden rounded-xl border border-line bg-[#f1efec]"
      >
        <img
          src={photoSrc(currentPhoto)}
          alt={`${carName}, photo ${activePlace + 1} of ${photos.length}`}
          className="aspect-[16/10] w-full object-cover"
        />

        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={showPrev}
              className="absolute top-1/2 left-3 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-ink/65 text-white transition-colors hover:bg-ink/85"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={showNext}
              className="absolute top-1/2 right-3 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-ink/65 text-white transition-colors hover:bg-ink/85"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </>
        )}

        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-ink/75 px-2.5 py-1 text-[12px] font-semibold text-white">
          <Camera aria-hidden="true" className="size-3.5" />
          <span>
            {activePlace + 1} / {photos.length}
          </span>
        </div>

        <button
          type="button"
          aria-label="Open photo in full screen"
          onClick={() => setIsFullscreen(true)}
          className="absolute right-3 bottom-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-md bg-ink/75 text-white transition-colors hover:bg-ink/90"
        >
          <Maximize2 aria-hidden="true" className="size-4" />
        </button>
      </div>

      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-6">
          {photos.map((photo, place) => {
            const isActive = place === activePlace;
            return (
              <li key={photo.id}>
                <button
                  type="button"
                  aria-label={`Show photo ${place + 1}`}
                  aria-pressed={isActive}
                  onClick={() => setActivePlace(place)}
                  className={`block w-full cursor-pointer overflow-hidden rounded-lg border-2 transition-[border-color,opacity] ${
                    isActive
                      ? 'border-petrol ring-2 ring-plate/70'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photoSrc(photo)}
                    alt=""
                    className="aspect-[16/10] w-full object-cover"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${carName} photos`}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink/95 p-4"
        >
          <button
            type="button"
            aria-label="Close full screen"
            onClick={() => setIsFullscreen(false)}
            className="absolute top-4 right-4 inline-flex size-target cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X aria-hidden="true" className="size-6" />
          </button>

          <div className="relative flex max-h-[82vh] w-full max-w-5xl items-center justify-center">
            {photos.length > 1 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={showPrev}
                className="absolute left-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft aria-hidden="true" className="size-6" />
              </button>
            )}

            <img
              src={photoSrc(currentPhoto)}
              alt={`${carName}, photo ${activePlace + 1} of ${photos.length}`}
              className="max-h-[78vh] w-auto max-w-full rounded-lg object-contain"
            />

            {photos.length > 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={showNext}
                className="absolute right-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronRight aria-hidden="true" className="size-6" />
              </button>
            )}
          </div>

          <p className="mt-3 text-[13px] font-semibold text-white/85">
            {activePlace + 1} of {photos.length}
          </p>
        </div>
      )}
    </div>
  );
}
