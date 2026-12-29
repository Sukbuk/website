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
import type { PracticeId } from '../content';
import NotFound from './NotFound';

export default function Practice() {
  const params = useParams();
  const id = params.practice as PracticeId | undefined;
  if (!id || !content.isPublished(id)) return <NotFound />;

  const practice = content.practice(id);
  const tracks = content.tracksFor(id);
  const projects = content.projectsFor(id);

  return (
    <>
      <PageHero
        eyebrow={practice.label}
        title={practice.headline}
        lede={practice.summary}
        actions={
          <>
            <Button to="/scope" size="lg" iconRight="arrow-right">Map a workflow</Button>
            <Button to="/services" variant="secondary" size="lg">All capabilities</Button>
          </>
        }
        aside={
          <Panel>
            <p className="spec-label">A useful starting point</p>
            <p className="mt-3 text-ink-muted">Bring the workflow, the people around it and the constraints you already know. We can work out the right next question together.</p>
          </Panel>
        }
      />

      <section aria-labelledby="tracks-heading" className="container-base py-14 md:py-20">
        <SectionHead
          id="tracks-heading"
          eyebrow="Ways to contribute"
          title="Choose the kind of support that fits"
          lede="These capability areas are related, but the starting point depends on what is uncertain, where the friction lives and who will operate the outcome."
        />
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tracks.map((track) => {
            const count = content.servicesForTrack(track.id).length;
            return (
              <li key={track.id}>
                <Panel interactive spotlight className="flex h-full flex-col">
                  <IconTile name={track.icon} />
                  <h3 className="mt-4 text-xl">
                    <Link to={`/services/${track.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">{track.label}</Link>
                  </h3>
                  <p className="mt-1 font-medium text-accent-ink">{track.tagline}</p>
                  <p className="mt-3 flex-1 text-sm text-ink-muted">{track.summary}</p>
                  <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent-ink">
                    {count} related {count === 1 ? 'capability' : 'capabilities'} <Icon name="arrow-right" />
                  </p>
                </Panel>
              </li>
            );
          })}
        </ul>
      </section>

      {projects.length > 0 && (
        <section aria-labelledby="work-heading" className="border-y border-rule bg-panel">
          <div className="container-base py-14 md:py-20">
            <Reveal>
              <SectionHead
                id="work-heading"
                eyebrow="Selected work"
                title="What this can look like in practice"
                lede="Client details stay generalized unless written permission allows more."
              />
              <Configurator projects={projects} />
            </Reveal>
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
