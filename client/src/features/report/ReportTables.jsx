import { INSPECTION_RESULT } from '@v360/shared/constants';
import { describeResult } from '@v360/shared/inspectionScore';
import { Image } from 'lucide-react';

const { GOOD, FAIR, POOR } = INSPECTION_RESULT;

// Green for a good answer, orange for a fault that can wait, red for an urgent one.
const CELLS = {
  [GOOD]: 'bg-[#eafdf1]',
  [FAIR]: 'bg-[#ffe3c8]',
  [POOR]: 'bg-[#ffd9d9]',
};

// A photo belongs to a check when its caption has the name of the check in it.
// Gives the place of the photo, or -1 when there is none.
function findPhotoPlace(photos, checkName) {
  const name = checkName.toLowerCase();
  for (let place = 0; place < photos.length; place++) {
    const caption = photos[place].caption;
    if (caption && caption.toLowerCase().includes(name)) {
      return place;
    }
  }
  return -1;
}

function CheckRow({ item, photos, onOpenPhoto }) {
  const photoPlace = findPhotoPlace(photos, item.name);

  let cellLook = 'bg-[#f4f4f4] text-muted';
  if (CELLS[item.result]) {
    cellLook = CELLS[item.result];
  }

  return (
    <tr className="break-inside-avoid border-t border-[#ebebeb] first:border-t-0">
      <th
        scope="row"
        className="bg-white px-[18px] py-2 text-left align-middle font-normal max-sm:px-3 print:py-1"
      >
        {item.name}
        {item.remarks && (
          <span className="mt-0.5 block text-[13px] text-muted print:text-[10px]">
            {item.remarks}
          </span>
        )}
        {photoPlace >= 0 && (
          <button
            type="button"
            onClick={() => onOpenPhoto(photoPlace)}
            aria-label={`View image: ${item.name}`}
            className="mt-1 flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[3px] border border-line bg-white px-2 text-[13px] text-plate hover:border-plate max-sm:min-h-11 print:hidden"
          >
            <Image aria-hidden="true" className="size-3.5" />
            View Image
          </button>
        )}
      </th>
      <td
        data-print-colours
        className={`border-l border-dashed border-[#bdbdbd] px-[18px] py-[11px] align-middle font-heading text-[14px] font-bold max-sm:px-3 print:py-1 print:text-[11px] ${cellLook}`}
      >
        {describeResult(item)}
      </td>
    </tr>
  );
}

// One table with the checks of a group
export function GroupTable({ group, hasHeading, photos, onOpenPhoto }) {
  return (
    <div className="shadow-[0_0_4px_rgb(0_0_0/0.12)] print:shadow-none">
      {hasHeading && (
        <h4
          data-print-colours
          className="border-b border-line bg-[#efefef] px-[18px] py-3 font-heading text-[15px] font-bold text-ink max-sm:px-3 print:py-1.5 print:text-[12px]"
        >
          {group.name}
        </h4>
      )}
      <table className="w-full table-fixed text-[15px] print:text-[11px]">
        <thead className="sr-only">
          <tr>
            <th scope="col" className="w-3/5">
              Check
            </th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          {group.results.map((item) => (
            <CheckRow key={item.id} item={item} photos={photos} onOpenPhoto={onOpenPhoto} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
