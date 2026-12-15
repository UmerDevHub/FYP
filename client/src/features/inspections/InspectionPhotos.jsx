import { TableEmpty } from '../../components/staff/DataTable.jsx';

export default function InspectionPhotos({ photos }) {
  if (photos.length === 0) return <TableEmpty message="No photos yet." />;
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {photos.map((photo) => (
        <li key={photo.id} className="break-inside-avoid">
          {/* Not lazy: a photo that is not loaded yet would be missing on paper. */}
          <img
            src={`/api/uploads/${photo.filePath}`}
            alt={photo.caption || 'Inspection photo'}
            className="aspect-[4/3] w-full rounded-control border border-line object-cover"
          />
          {photo.caption && (
            <p className="mt-1 text-(length:--ws-note) text-muted">{photo.caption}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
