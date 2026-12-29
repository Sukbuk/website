import { useState, type FormEvent } from 'react';
import { content } from '../../content';
import type { Booking, Slot } from '../../engine/scheduling';
import { makeBooking, requestMessage } from '../../engine/scheduling/ui';
import { Button } from '../Button';
import { Field } from '../Field';
import type { SentResult } from '../toolkit/LeadOutcome';
import type { MeetingType } from './useBooking';

interface DetailsFormProps {
  meeting: MeetingType;
  slot: Slot;
  visitorTz: string;
  businessTz: string;
  onSent: (result: SentResult, booking: Booking) => void;
}

const bookingFor = (meeting: MeetingType, slot: Slot, id: string, visitorEmail?: string): Booking =>
  makeBooking({
    id,
    slot,
    meeting,
    siteName: content.site.name,
    organizerEmail: content.site.email,
    visitorEmail,
  });

export function DetailsForm({ meeting, slot, visitorTz, businessTz, onSent }: DetailsFormProps) {
  const [values, setValues] = useState({ name: '', email: '', company: '', notes: '' });

  const set = (key: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const email = values.email.trim();
    const booking = bookingFor(meeting, slot, 'call-request', email || undefined);
    const lines = [
      `Name: ${values.name.trim()}`,
      `Email: ${email}`,
      values.company.trim() ? `Organization: ${values.company.trim()}` : '',
      requestMessage(booking, visitorTz, businessTz, values.notes),
    ].filter(Boolean);
    const draftUrl = `mailto:${content.site.email}?subject=${encodeURIComponent(`${meeting.label} request`)}&body=${encodeURIComponent(lines.join('\n\n'))}`;
    onSent({ draftUrl }, booking);
  }

  return (
    <form onSubmit={onSubmit} aria-describedby="details-note" className="grid gap-4 sm:grid-cols-2">
      <Field label="Name" name="name" autoComplete="name" required value={values.name} onChange={set('name')} />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={values.email}
        onChange={set('email')}
        hint="Where the confirmation goes."
      />
      <Field
        label="Company"
        name="company"
        autoComplete="organization"
        value={values.company}
        onChange={set('company')}
        hint="Optional."
        className="sm:col-span-2"
      />
      <Field
        label="Anything to know beforehand?"
        name="notes"
        multiline
        rows={4}
        maxLength={1500}
        value={values.notes}
        onChange={set('notes')}
        hint="Optional. A line on what you want to cover is plenty."
        className="sm:col-span-2"
      />
      <div className="space-y-3 sm:col-span-2">
        <p id="details-note" className="text-sm text-ink-muted">
          Request this time; you will get a confirmation by email. Submitting does not reserve it. {content.engine.leads.responseTime}
        </p>
        <Button type="submit" size="lg" icon="calendar-check" className="w-full sm:w-auto">
          Prepare call request email
        </Button>
      </div>
    </form>
  );
}
