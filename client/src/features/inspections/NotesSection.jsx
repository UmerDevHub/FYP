import { Gauge } from 'lucide-react';
import { Field, Textarea } from '../../components/ui.jsx';

// FR-IN-03 and FR-IN-04: mileage, the document check with notes, and damage and repaint notes.
// notes: { mileageKm, documentsVerified, documentNotes, damageNotes }
// onChange(name, value) saves one of them in the form.
export default function NotesSection({ notes, onChange, isEditable }) {
  return (
    <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <h2 className="flex items-center gap-2 border-b border-line/70 pb-3 font-heading text-[16px] font-bold text-petrol">
        <Gauge aria-hidden="true" className="size-4 shrink-0 text-petrol" />
        <span>Mileage, documents and damage</span>
      </h2>
      <div className="mt-4 flex flex-col gap-4">
        <Field
          label="Mileage in km, as on the odometer"
          inputMode="numeric"
          placeholder="e.g. 82000"
          value={notes.mileageKm}
          disabled={!isEditable}
          onChange={(event) => onChange('mileageKm', event.target.value)}
        />
        <label className="flex min-h-target cursor-pointer items-center gap-3 rounded-xl border border-line bg-paper/45 px-3.5 py-2.5 text-[14px] font-semibold text-ink">
          <input
            type="checkbox"
            checked={notes.documentsVerified}
            disabled={!isEditable}
            onChange={(event) => onChange('documentsVerified', event.target.checked)}
            className="size-5 accent-petrol disabled:cursor-not-allowed"
          />
          <span>The car documents are checked and match the car</span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Textarea
            label="Notes about the documents"
            placeholder="Add any notes…"
            value={notes.documentNotes}
            disabled={!isEditable}
            onChange={(event) => onChange('documentNotes', event.target.value)}
          />
          <Textarea
            label="Visible damage and repaint"
            hint="Write where and what, for example: Rear bumper repainted."
            placeholder="Write where and what…"
            value={notes.damageNotes}
            disabled={!isEditable}
            onChange={(event) => onChange('damageNotes', event.target.value)}
          />
        </div>
      </div>
    </section>
  );
}
