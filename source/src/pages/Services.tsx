import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { ProcessExplorer } from '../components/ProcessExplorer';
import { CtaBand } from '../components/ui/CtaBand';
import { PageHero, SectionHead } from '../components/ui/PageHero';
import { IconTile } from '../components/ui/Stat';
import { content } from '../content';

export default function Services() {
  return (
    <>
      <PageHero
        eyebrow="Capabilities"
        title="Practical technology for the way AEC work happens"
        lede="Explore opportunities across workflow discovery, software integration, operations and team adoption. Start with the challenge; the tool choice comes later."
        actions={
          <>
            <Button to="/scope" size="lg" iconRight="arrow-right">Map a workflow</Button>
            <Button to="/portfolio" variant="secondary" size="lg">See selected work</Button>
          </>
        }
      />

      {content.tracks.map((track) => {
        const capabilities = content.servicesForTrack(track.id);
        return (
          <section key={track.id} aria-labelledby={`${track.id}-heading`} className="container-base py-12 md:py-16">
            <SectionHead
              id={`${track.id}-heading`}
              eyebrow={track.practice === 'coaching' ? 'Enablement' : 'Delivery'}
              title={track.label}
              lede={track.summary}
            />
            <ul className="grid gap-5 md:grid-cols-2">
              {capabilities.map((capability) => (
                <li key={capability.id}>
                  <Panel className="h-full">
                    <div className="flex items-start gap-4">
                      <IconTile name={track.icon} />
                      <div>
                        <h3 className="text-xl">{capability.name}</h3>
                        <p className="mt-2 text-sm text-ink-muted">{capability.summary}</p>
                      </div>
                    </div>
                    <div className="mt-5 grid gap-4 border-t border-rule pt-4 sm:grid-cols-2">
                      <div>
                        <p className="spec-label">Opportunity</p>
                        <p className="mt-1 text-sm">{capability.opportunity}</p>
                      </div>
                      <div>
                        <p className="spec-label">A useful signal</p>
                        <p className="mt-1 text-sm text-ink-muted">{capability.recognize[0]}</p>
                      </div>
                    </div>
                    <Link
                      to={`/services/${track.id}`}
                      className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent-ink"
                    >
                      Explore {track.label.toLowerCase()} <Icon name="arrow-right" size={16} />
                    </Link>
                  </Panel>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section aria-labelledby="process-heading" className="border-y border-rule bg-panel">
        <div className="container-base py-14 md:py-16">
          <SectionHead
            id="process-heading"
            eyebrow="Working together"
            title="Understand first. Make changes with the team."
            lede="The shape of the work follows the problem, access and operating context. Decisions and hand-offs are made visible as the work develops."
          />
          <ProcessExplorer />
        </div>
      </section>

      <section aria-labelledby="boundary-heading" className="container-base py-14 md:py-16">
        <SectionHead
          id="boundary-heading"
          eyebrow="Fit matters"
          title="A good recommendation includes its limits"
          lede="Not every friction point needs custom software. Constraints, existing investments and operational ownership are part of the solution."
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {[
            ['Use what already works', 'Check whether existing platform capabilities or standards solve the problem before adding another system.'],
            ['Design for exceptions', 'Real project workflows include edge cases, changing inputs and people who need to recover from failure.'],
            ['Leave ownership behind', 'A useful change includes a clear handover and a team that knows how to maintain or adapt it.'],
          ].map(([title, body]) => (
            <li key={title}>
              <Panel tone="alt" className="h-full">
                <h3 className="text-lg">{title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{body}</p>
              </Panel>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand />
    </>
  );
}
