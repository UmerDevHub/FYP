import Section from '../../components/staff/Section.jsx';
import { Field, Textarea } from '../../components/ui.jsx';
import { formatMileage } from '../../lib/format.js';

function NoteToRead({ label, children }) {
  return (
    <div className="grid gap-x-6 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[12rem_1fr]">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words">{children || 'Nothing written'}</dd>
    </div>
  );
}

// notes: { mileageKm, documentsVerified, documentNotes, damageNotes }. onChange(name, value) saves one.

export default function NotesSection({ notes, onChange, isEditable }) {
  if (!isEditable) {
    return (
      <Section title="Mileage, documents and damage" isFlush>
        <dl className="ws-rows">
          <NoteToRead label="Mileage">{formatMileage(notes.mileageKm)}</NoteToRead>
          <NoteToRead label="Documents">
            {notes.documentsVerified ? 'Checked and match the car' : 'Not checked'}
          </NoteToRead>
          <NoteToRead label="Notes about the documents">{notes.documentNotes}</NoteToRead>
          <NoteToRead label="Damage and repaint">{notes.damageNotes}</NoteToRead>
        </dl>
      </Section>
    );
  }

  return (
    <Section title="Mileage, documents and damage">
      <div className="flex flex-col gap-4">
        <Field
          label="Mileage in km, as on the odometer"
          wrapperClassName="sm:max-w-64"
          inputMode="numeric"
          placeholder="e.g. 82000"
          value={notes.mileageKm}
          onChange={(event) => onChange('mileageKm', event.target.value)}
        />
        <label className="flex min-h-target cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            checked={notes.documentsVerified}
            onChange={(event) => onChange('documentsVerified', event.target.checked)}
            className="size-4.5"
          />
          <span>The car documents are checked and match the car</span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Textarea
            label="Notes about the documents"
            value={notes.documentNotes}
            onChange={(event) => onChange('documentNotes', event.target.value)}
          />
          <Textarea
            label="Visible damage and repaint"
            hint="Write where and what, for example: Rear bumper repainted."
            value={notes.damageNotes}
            onChange={(event) => onChange('damageNotes', event.target.value)}
          />
        </div>
      </div>
    </Section>
  );
}
