import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { CopyButton } from '../components/ui/CopyButton';
import { CtaBand } from '../components/ui/CtaBand';
import { PageHero, SectionHead } from '../components/ui/PageHero';
import { content } from '../content';
import { decodeBrief, encodeBrief, type BriefSelection } from '../engine/brief/codec';

const toId = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const allCapabilities = content.capabilities;
const personaOptions = [...new Set(allCapabilities.flatMap((item) => item.personas))]
  .map((label) => ({ id: toId(label), label }));
const situationOptions = content.finder.questions.find((item) => item.id === 'situation')?.options ?? [];

function initialBrief(): BriefSelection {
  const token = typeof window === 'undefined' ? '' : window.location.hash.slice(1);
  const decoded = decodeBrief(token);
  const capabilityIds = decoded?.capabilityIds.filter((id) => content.capabilityById(id)) ?? [];
  const platformIds = decoded?.platformIds.filter((id) => allCapabilities.some((capability) => capability.platforms.some((name) => toId(name) === id))) ?? [];
  return {
    ...(decoded?.personaId && personaOptions.some((item) => item.id === decoded.personaId) ? { personaId: decoded.personaId } : {}),
    ...(decoded?.situationId && situationOptions.some((item) => item.id === decoded.situationId) ? { situationId: decoded.situationId } : {}),
    capabilityIds: capabilityIds.length ? capabilityIds : ['automation-integration'],
    platformIds,
  };
}

function briefUrl(brief: BriefSelection) {
  return `${window.location.origin}${window.location.pathname}#${encodeBrief(brief)}`;
}

function emailDraft(brief: BriefSelection, name: string, email: string, note: string) {
  const capabilityNames = brief.capabilityIds.map((id) => content.capabilityById(id)?.name).filter(Boolean);
  const platformNames = [...new Set(brief.platformIds.map((id) => allCapabilities.flatMap((item) => item.platforms).find((name) => toId(name) === id)).filter(Boolean))];
  const persona = personaOptions.find((item) => item.id === brief.personaId)?.label;
  const situation = situationOptions.find((item) => item.id === brief.situationId)?.label;
  const lines = [
    `Name: ${name.trim()}`,
    `Email: ${email.trim()}`,
    persona ? `Role or perspective: ${persona}` : '',
    situation ? `Workflow signal: ${situation}` : '',
    `Capabilities to explore: ${capabilityNames.join(', ')}`,
    platformNames.length ? `Platforms or systems: ${platformNames.join(', ')}` : '',
    '',
    note.trim() ? `Context:\n${note.trim()}` : 'I would like to discuss a useful next step.',
  ].filter(Boolean);
  return `mailto:${content.site.email}?subject=${encodeURIComponent('AEC workflow conversation')}&body=${encodeURIComponent(lines.join('\n'))}`;
}

export default function Scope() {
  const location = useLocation();
  const [brief, setBrief] = useState<BriefSelection>(initialBrief);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    const token = location.hash.slice(1);
    const decoded = decodeBrief(token);
    if (decoded) {
      const capabilityIds = decoded.capabilityIds.filter((id) => content.capabilityById(id));
      const platformIds = decoded.platformIds.filter((id) => allCapabilities.some((capability) => capability.platforms.some((platform) => toId(platform) === id)));
      setBrief({
        ...(decoded.personaId && personaOptions.some((item) => item.id === decoded.personaId) ? { personaId: decoded.personaId } : {}),
        ...(decoded.situationId && situationOptions.some((item) => item.id === decoded.situationId) ? { situationId: decoded.situationId } : {}),
        capabilityIds: capabilityIds.length ? capabilityIds : ['automation-integration'],
        platformIds,
      });
    }
  }, [location.hash]);

  const selectedCapabilities = useMemo(
    () => brief.capabilityIds.map((id) => content.capabilityById(id)).filter((item) => item !== undefined),
    [brief.capabilityIds],
  );
  const platformOptions = useMemo(
    () => [...new Set(selectedCapabilities.flatMap((item) => item.platforms))],
    [selectedCapabilities],
  );

  const toggleCapability = (id: string) => {
    setDraft('');
    setBrief((current) => {
      if (current.capabilityIds.includes(id)) {
        if (current.capabilityIds.length === 1) return current;
        return {
          ...current,
          capabilityIds: current.capabilityIds.filter((item) => item !== id),
          platformIds: current.platformIds.filter((platformId) =>
            selectedCapabilities.filter((capability) => capability.id !== id).some((capability) =>
              capability.platforms.some((platform) => toId(platform) === platformId)),
          ),
        };
      }
      return { ...current, capabilityIds: [...current.capabilityIds, id].slice(0, 12) };
    });
  };

  const togglePlatform = (platform: string) => {
    const id = toId(platform);
    setDraft('');
    setBrief((current) => ({
      ...current,
      platformIds: current.platformIds.includes(id)
        ? current.platformIds.filter((item) => item !== id)
        : [...current.platformIds, id].slice(0, 12),
    }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDraft(emailDraft(brief, name, email, note));
  };

  return (
    <>
      <PageHero
        eyebrow="Engagement brief"
        title="Make the workflow visible"
        lede="Capture the friction, the systems involved and the capability areas worth exploring. This brief is a conversation starter—not a quote, commitment or automated assessment."
      />

      <section className="container-base grid gap-8 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-8">
          <Panel as="section" aria-labelledby="brief-capabilities-heading">
            <SectionHead id="brief-capabilities-heading" eyebrow="01 · Capability areas" title="What might be useful to explore?" lede="Select one or more. You can change this as your understanding develops." />
            <ul className="grid gap-3 md:grid-cols-2">
              {allCapabilities.map((capability) => (
                <li key={capability.id}>
                  <label className="flex h-full cursor-pointer gap-3 rounded-sm border border-rule-strong p-4 transition-colors hover:border-accent has-[:checked]:border-accent has-[:checked]:bg-panel-alt has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus">
                    <input
                      type="checkbox"
                      checked={brief.capabilityIds.includes(capability.id)}
                      onChange={() => toggleCapability(capability.id)}
                      className="mt-1 accent-[var(--accent)]"
                    />
                    <span>
                      <span className="block font-semibold">{capability.name}</span>
                      <span className="mt-1 block text-sm text-ink-muted">{capability.opportunity}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel as="section" aria-labelledby="brief-context-heading">
            <SectionHead id="brief-context-heading" eyebrow="02 · Context" title="What surrounds the work?" lede="These selections are optional. The brief stores category IDs only." />
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium">
                Role or perspective
                <select
                  value={brief.personaId ?? ''}
                  onChange={(event) => setBrief((current) => ({ ...current, personaId: event.target.value || undefined }))}
                  className="min-h-11 w-full min-w-0 rounded-sm border border-rule-strong bg-canvas px-3 text-ink"
                >
                  <option value="">Choose if useful</option>
                  {personaOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Workflow signal
                <select
                  value={brief.situationId ?? ''}
                  onChange={(event) => setBrief((current) => ({ ...current, situationId: event.target.value || undefined }))}
                  className="min-h-11 w-full min-w-0 rounded-sm border border-rule-strong bg-canvas px-3 text-ink"
                >
                  <option value="">Choose if useful</option>
                  {situationOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
            </div>
            {platformOptions.length > 0 && (
              <fieldset className="mt-6">
                <legend className="text-sm font-medium">Platforms or systems involved</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {platformOptions.map((platform) => (
                    <label key={platform} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-rule-strong px-3 py-2 text-sm has-[:checked]:border-accent has-[:checked]:bg-panel-alt">
                      <input type="checkbox" checked={brief.platformIds.includes(toId(platform))} onChange={() => togglePlatform(platform)} />
                      {platform}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </Panel>

          <Panel as="section" aria-labelledby="share-heading" tone="alt">
            <div className="flex items-start gap-3">
              <Icon name="lock" className="mt-1 shrink-0 text-accent-ink" />
              <div>
                <h2 id="share-heading" className="text-lg">Share the shape, not private details</h2>
                <p className="mt-2 text-sm text-ink-muted">
                  The share link contains only capability, role, situation and platform IDs. Your name, email and notes are never placed in the link or saved by this page.
                </p>
              </div>
            </div>
            <CopyButton text={() => briefUrl(brief)} label="Copy shareable brief link" done="Brief link copied" size="md" />
          </Panel>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20">
          <Panel as="section" aria-labelledby="summary-heading">
            <h2 id="summary-heading" className="text-xl">Your brief</h2>
            <p className="mt-2 text-sm text-ink-muted">A working snapshot you can revise before sharing.</p>
            <ul className="mt-5 space-y-4 border-t border-rule pt-4">
              {selectedCapabilities.map((capability) => (
                <li key={capability.id}>
                  <p className="font-semibold">{capability.name}</p>
                  <p className="mt-1 text-sm text-ink-muted">{capability.nuances[0]}</p>
                </li>
              ))}
            </ul>
            <form onSubmit={submit} className="mt-6 space-y-4 border-t border-rule pt-5">
              <h3 className="font-semibold">Ask for a useful next step</h3>
              <Field label="Name" name="name" autoComplete="name" required value={name} onChange={(event) => { setName(event.target.value); setDraft(''); }} />
              <Field label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => { setEmail(event.target.value); setDraft(''); }} />
              <Field
                label="Anything else to know?"
                name="context"
                multiline
                rows={4}
                maxLength={1200}
                value={note}
                onChange={(event) => { setNote(event.target.value); setDraft(''); }}
                hint="Optional. Do not include confidential project or client data."
              />
              {draft ? (
                <div className="space-y-3" role="status" aria-live="polite">
                  <p className="text-sm text-ink-muted">Your email draft is ready. It has not been sent; review it in your email app and press send.</p>
                  <Button href={draft} size="lg" icon="mail-check" className="w-full">Open email draft</Button>
                </div>
              ) : (
                <Button type="submit" size="lg" icon="mail" className="w-full">Prepare an email</Button>
              )}
            </form>
          </Panel>
          <p className="text-sm text-ink-muted">
            Want to talk first? <a href={`mailto:${content.site.email}`} className="font-semibold text-accent-ink underline underline-offset-2">{content.site.email}</a>
          </p>
        </aside>
      </section>
      <CtaBand title="A clear next question is progress" />
    </>
  );
}
