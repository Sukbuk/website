import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { SpecList, SpecRow } from '../components/SpecRow';
import { CopyButton } from '../components/ui/CopyButton';
import { PageHero } from '../components/ui/PageHero';
import { content } from '../content';
import { features } from '../engine/react/instances';

type ContactValues = { name: string; email: string; company: string; message: string };
const EMPTY: ContactValues = { name: '', email: '', company: '', message: '' };

export default function Contact() {
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [interests, setInterests] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const tel = content.site.phone.replace(/[^\d+]/g, '');
  const update = (key: keyof ContactValues) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    setDraft('');
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tracks = interests.map((id) => content.trackById(id)?.label).filter(Boolean);
    const lines = [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      values.company.trim() ? `Organization: ${values.company.trim()}` : '',
      tracks.length ? `Capability areas: ${tracks.join(', ')}` : '',
      '',
      values.message.trim(),
    ].filter(Boolean);
    const href = `mailto:${content.site.email}?subject=${encodeURIComponent('AEC workflow conversation')}&body=${encodeURIComponent(lines.join('\n'))}`;
    setDraft(href);
  };

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Start with what is getting in the way"
        lede="Share the workflow, the people it affects and the outcome you are trying to improve."
      />

      <div className="container-base grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-14">
        <section aria-labelledby="form-heading">
          {draft && (
            <Panel id="contact-outcome" role="status" aria-live="polite" className="mb-8 border-accent">
              <h2 className="flex items-center gap-2 text-xl"><Icon name="mail-check" className="text-accent-ink" />Your email draft is ready</h2>
              <p className="mt-2 text-ink-muted">Nothing has been sent. Open the draft, review the details and press send in your email app.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button href={draft} icon="mail" size="lg">Open email draft</Button>
                <CopyButton text={() => decodeURIComponent(draft.split('&body=')[1] ?? '')} label="Copy message" />
              </div>
            </Panel>
          )}
          <h2 id="form-heading" className="mb-8 text-2xl">Describe the opportunity</h2>
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Name" name="name" required autoComplete="name" value={values.name} onChange={update('name')} />
              <Field label="Email" name="email" type="email" required autoComplete="email" value={values.email} onChange={update('email')} />
              <Field label="Organization" name="company" autoComplete="organization" value={values.company} onChange={update('company')} className="sm:col-span-2" hint="Optional." />
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">What areas might be involved?</legend>
              <div className="flex flex-wrap gap-2">
                {content.tracks.map((track) => (
                  <label key={track.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-rule-strong bg-panel px-3 py-2 text-sm hover:border-accent has-[:checked]:border-accent has-[:checked]:bg-panel-alt">
                    <input
                      type="checkbox"
                      checked={interests.includes(track.id)}
                      onChange={() => setInterests((current) => current.includes(track.id) ? current.filter((id) => id !== track.id) : [...current, track.id])}
                    />
                    {track.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field
              name="message"
              multiline
              label="What is happening, and what would better look like?"
              required
              maxLength={2000}
              value={values.message}
              onChange={update('message')}
              hint="Please avoid confidential project, client or personal data."
            />
            {draft ? (
              <Button type="button" variant="secondary" icon="refresh" onClick={() => setDraft('')}>Edit message</Button>
            ) : (
              <Button type="submit" size="lg" icon="mail">Prepare email draft</Button>
            )}
            <p className="text-sm text-ink-muted">
              This static site does not submit your message to a server. Your email app opens only when you choose the draft link.
            </p>
          </form>
        </section>

        <aside aria-label="Contact details" className="space-y-6">
          <Panel>
            <h2 className="spec-label mb-2">Direct contact</h2>
            <SpecList>
              <SpecRow label="Email" stacked>
                <a href={`mailto:${content.site.email}`} className="break-all font-semibold text-accent-ink">{content.site.email}</a>
              </SpecRow>
              <SpecRow label="Phone" stacked>
                <a href={`tel:${tel}`} className="font-semibold text-accent-ink">{content.site.phone}</a>
              </SpecRow>
              <SpecRow label="Location" stacked>{content.site.location}{content.site.remote && ' · Remote'}</SpecRow>
            </SpecList>
          </Panel>
          {features.booking && (
            <Panel tone="alt">
              <h2 className="spec-label mb-3">Prefer a conversation?</h2>
              <p className="text-sm text-ink-muted">Choose a call type and a time that works across your time zones. A request is not confirmed until you receive a reply.</p>
              <Button to="/book" variant="secondary" icon="calendar" className="mt-4 w-full">Request a call</Button>
            </Panel>
          )}
          <Panel>
            <h2 className="spec-label mb-4">Connect online</h2>
            <Button href={content.site.social.linkedin} target="_blank" rel="noopener noreferrer" variant="secondary" icon="linkedin" iconRight="arrow-up-right" className="w-full">
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </Button>
            <Link to="/scope" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-accent-ink">Build a workflow brief</Link>
          </Panel>
        </aside>
      </div>
    </>
  );
}
