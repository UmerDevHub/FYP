export function resolveCarCoverSrc(car) {
  if (!car.coverPhoto) return null;
  return `/api/uploads/${car.coverPhoto}`;
}

export function resolveCarGalleryPhotos(car) {
  const photos = car.photos ?? [];
  return photos.map((photo) => ({ ...photo, src: `/api/uploads/${photo.filePath}` }));
}
