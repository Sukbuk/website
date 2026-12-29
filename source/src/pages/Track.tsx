import { Link, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { Configurator } from '../components/Configurator';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { Reveal } from '../components/Reveal';
import { CtaBand } from '../components/ui/CtaBand';
import { PageHero, SectionHead } from '../components/ui/PageHero';
import { IconTile } from '../components/ui/Stat';
import { content } from '../content';
import NotFound from './NotFound';

export default function TrackPage() {
  const { track: id } = useParams();
  const track = id ? content.trackById(id) : undefined;
  if (!track) return <NotFound />;

  const capabilities = content.servicesForTrack(track.id);
  const projects = content.projectsForTrack(track.id);
  const siblings = content.tracksFor(track.practice).filter((item) => item.id !== track.id);
  const practice = content.practice(track.practice);

  return (
    <>
      <PageHero
        eyebrow={`${practice.label} · Capability area`}
        title={track.label}
        lede={`${track.tagline}. ${track.summary}`}
        actions={
          <>
            <Button to="/scope" size="lg" iconRight="arrow-right">Map a workflow</Button>
            <Button to="/book" variant="secondary" size="lg" icon="calendar">Talk it through</Button>
          </>
        }
        aside={
          <Panel aria-label="Who this is for">
            <p className="spec-label mb-3">Often useful when</p>
            <ul className="space-y-3 text-sm">
              {track.idealFor.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Icon name="check" className="mt-1 shrink-0 text-accent-ink" />
                  {line}
                </li>
              ))}
            </ul>
          </Panel>
        }
      />

      <section aria-labelledby="capabilities-heading" className="container-base py-14 md:py-16">
        <SectionHead
          id="capabilities-heading"
          eyebrow="Capabilities"
          title="What this can make possible"
          lede="These are starting points for a conversation, not prescriptive packages. The best fit depends on workflow, systems, data boundaries and who will own the result."
        />
        <ul className="space-y-5">
          {capabilities.map((capability) => (
            <li key={capability.id}>
              <Panel className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.65fr)]">
                <div>
                  <p className="spec-label">{capability.personas.slice(0, 2).join(' · ')}</p>
                  <h3 className="mt-2 text-2xl">{capability.name}</h3>
                  <p className="mt-3 text-ink-muted">{capability.summary}</p>
                  <div className="mt-5">
                    <p className="spec-label">Possible opportunity</p>
                    <p className="mt-1">{capability.opportunity}</p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {capability.platforms.map((platform) => (
                      <span key={platform} className="rounded-sm border border-rule px-2.5 py-1 text-xs text-ink-muted">{platform}</span>
                    ))}
                  </div>
                </div>
                <div className="space-y-5 border-t border-rule pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <div>
                    <p className="spec-label">You might recognize</p>
                    <ul className="mt-2 space-y-2 text-sm text-ink-muted">
                      {capability.recognize.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="spec-label">Important nuance</p>
                    <ul className="mt-2 space-y-2 text-sm text-ink-muted">
                      {capability.nuances.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                  </div>
                  <Button to="/scope" variant="secondary" iconRight="arrow-right">Include in a brief</Button>
                </div>
              </Panel>
            </li>
          ))}
        </ul>
      </section>

      {projects.length > 0 && (
        <section aria-labelledby="work-heading" className="border-y border-rule bg-panel">
          <div className="container-base py-14 md:py-16">
            <SectionHead
              id="work-heading"
              eyebrow="Related work"
              title="How similar patterns have been approached"
              lede="Examples are generalized unless the relevant organization has approved being named."
            />
            <Reveal><Configurator projects={projects} /></Reveal>
          </div>
        </section>
      )}

      {siblings.length > 0 && (
        <section aria-labelledby="other-heading" className="container-base py-14 md:py-16">
          <SectionHead id="other-heading" eyebrow={practice.label} title="Related capability areas" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {siblings.map((item) => (
              <li key={item.id}>
                <Link to={`/services/${item.id}`} className="flex h-full items-center gap-3 rounded-sm border border-rule p-4 no-underline hover:border-accent hover:bg-panel-alt">
                  <IconTile name={item.icon} className="size-10" />
                  <span>
                    <span className="block font-semibold text-ink">{item.label}</span>
                    <span className="block text-sm text-ink-muted">{item.tagline}</span>
                  </span>
                  <Icon name="arrow-right" className="ml-auto text-accent-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CtaBand />
    </>
  );
}
