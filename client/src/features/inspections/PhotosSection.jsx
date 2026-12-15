import { LIMITS } from '@v360/shared/constants';
import PhotoUpload from '../../components/PhotoUpload.jsx';
import Section from '../../components/staff/Section.jsx';
import { useUploadPhoto } from './inspectionHooks.js';
import InspectionPhotos from './InspectionPhotos.jsx';

export default function PhotosSection({ inspection, isEditable }) {
  const uploadPhoto = useUploadPhoto(inspection.id);
  const count = inspection.photos.length;

  return (
    <Section
      title="Photos"
      text={
        isEditable
          ? `${count} added. At least ${LIMITS.MIN_INSPECTION_PHOTOS} are needed to submit.`
          : `${count} added`
      }
    >
      <InspectionPhotos photos={inspection.photos} />
      {isEditable && <PhotoUpload uploadPhoto={uploadPhoto} hasCaption />}
    </Section>
  );
}
