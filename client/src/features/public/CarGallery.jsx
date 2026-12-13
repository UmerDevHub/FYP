import { CarFront, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import PhotoViewer from '../../components/site/PhotoViewer.jsx';

const ARROW =
  'absolute top-1/2 flex h-[70px] w-14 -translate-y-1/2 cursor-pointer items-center justify-center bg-black/30 text-white hover:bg-black/60 max-sm:h-14 max-sm:w-11';

// One large photo with an arrow on each side, and the other photos in a row under it. A click on
// the large photo opens it over the whole screen. children lie on the photo (the tag, the heart).
export default function CarGallery({ photos, carName, children }) {
  const [place, setPlace] = useState(0);
  const [viewerPlace, setViewerPlace] = useState(null);
  const strip = useRef(null);
  const touchStart = useRef(null);

  if (photos.length === 0) {
    return (
      <div className="relative flex aspect-[4/3] flex-col items-center justify-center gap-2 bg-[#ececec] text-muted">
        <CarFront aria-hidden="true" className="size-16 text-[#a5a5a5]" strokeWidth={1} />
        Photos coming soon
        {children}
      </div>
    );
  }

  function show(next) {
    setPlace(next);
    // Bring its small photo into view without moving the page.
    const thumb = strip.current?.children[next];
    if (thumb) strip.current.scrollTo({ left: thumb.offsetLeft - thumb.offsetWidth });
  }

  function step(direction) {
    show((place + direction + photos.length) % photos.length);
  }

  function handleTouchEnd(event) {
    const moved = event.changedTouches[0].clientX - touchStart.current;
    if (photos.length > 1 && Math.abs(moved) > 40) step(moved > 0 ? -1 : 1);
  }

  return (
    <div>
      <div
        className="relative"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0].clientX;
        }}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          aria-label="Open the photo in full screen"
          onClick={() => setViewerPlace(place)}
          className="block w-full cursor-zoom-in"
        >
          <img
            src={photos[place].src}
            alt={`${carName}, photo ${place + 1} of ${photos.length}`}
            className="aspect-[4/3] w-full object-cover"
          />
        </button>
        {children}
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

      {photos.length > 1 && (
        <ul ref={strip} className="site-scroller relative mt-0.5 gap-0.5 scroll-smooth">
          {photos.map((photo, number) => (
            <li key={photo.id} className="w-[calc((100%-6px)/4)] shrink-0">
              <button
                type="button"
                aria-label={`Show photo ${number + 1}`}
                aria-pressed={number === place}
                onClick={() => show(number)}
                className={`block w-full cursor-pointer bg-black ${
                  number === place ? '' : '[&>img]:opacity-55 [&>img]:hover:opacity-100'
                }`}
              >
                <img src={photo.src} alt="" className="aspect-[4/3] w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <PhotoViewer
        photos={photos}
        place={viewerPlace}
        onMove={setViewerPlace}
        onClose={() => setViewerPlace(null)}
        carName={carName}
      />
    </div>
  );
}
