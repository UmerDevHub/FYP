import { useState } from 'react';

// The cover first. Every small picture is a button, so it works with touch and with the keyboard.
export default function CarGallery({ photos, carName }) {
  const [activePlace, setActivePlace] = useState(0);

  if (photos.length === 0) {
    return (
      <p className="flex aspect-[4/3] items-center justify-center bg-petrol-tint text-muted">
        No photos yet
      </p>
    );
  }

  return (
    <div className="print:hidden">
      <img
        src={`/api/uploads/${photos[activePlace].filePath}`}
        alt={`${carName}, photo ${activePlace + 1} of ${photos.length}`}
        className="aspect-[4/3] w-full rounded-control object-cover"
      />
      <ul className="mt-3 grid grid-cols-4 gap-3">
        {photos.map((photo, place) => {
          const border = place === activePlace ? 'border-petrol' : 'border-transparent';
          return (
            <li key={photo.id}>
              <button
                type="button"
                aria-label={`Show photo ${place + 1}`}
                aria-pressed={place === activePlace}
                onClick={() => setActivePlace(place)}
                className={`block w-full overflow-hidden rounded-control border-2 ${border}`}
              >
                <img
                  src={`/api/uploads/${photo.filePath}`}
                  alt=""
                  className="aspect-[4/3] w-full object-cover"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
