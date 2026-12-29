import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Configurator } from '../components/Configurator';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { Reveal } from '../components/Reveal';
import { SolutionFinder } from '../components/SolutionFinder';
import { CtaBand } from '../components/ui/CtaBand';
import { PageHero, SectionHead } from '../components/ui/PageHero';
import { content } from '../content';
import { features } from '../engine/react/instances';

const FRICTION = [
  { label: 'Repeated hand-offs', body: 'The same information is copied, checked or rebuilt as work moves between people and tools.' },
  { label: 'Unclear ownership', body: 'A useful automation or system exists, but nobody has the context or mandate to keep it dependable.' },
  { label: 'Tools without adoption', body: 'Capabilities are available, yet standards, incentives or team confidence keep workarounds in place.' },
];

export default function Home() {
  const capabilities = content.capabilities.slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden border-b border-rule">
        <div aria-hidden className="bg-blueprint absolute inset-0 [mask-image:linear-gradient(to_bottom,black_35%,transparent)]" />
        <div className="container-base relative grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-16">
          <div>
            <p className="spec-label mb-4">{content.site.hero.eyebrow}</p>
            <h1>{content.site.hero.headline}</h1>
            <p className="mt-6 max-w-2xl text-lg text-ink-muted">{content.site.hero.lede}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to="/scope" size="lg" iconRight="arrow-right">Map a workflow</Button>
              <Button to="/portfolio" variant="secondary" size="lg" icon="briefcase">Explore selected work</Button>
            </div>
            <p className="mt-5 max-w-xl text-sm text-ink-muted">
              Independent perspective, shaped around your team, existing systems and the realities of AEC delivery.
            </p>
          </div>

          <Panel spotlight aria-label="Connected workflow illustration" className="overflow-hidden">
            <p className="spec-label">A better-connected workflow</p>
            <div className="mt-6 grid grid-cols-1 items-center gap-2 text-center xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-1">
              {[
                ['Context', 'People and intent'],
                ['Information', 'Systems and data'],
                ['Outcome', 'Work that moves'],
              ].map(([title, detail], i) => (
                <div key={title} className="contents">
                  <div className="rounded-sm border border-rule-strong bg-panel-alt px-1 py-4">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-xs text-ink-muted">{detail}</p>
                  </div>
                  {i < 2 && <Icon name="arrow-right" className="rotate-90 text-accent-ink xl:rotate-0" />}
                </div>
              ))}
            </div>
            <p className="mt-5 border-t border-rule pt-4 text-sm text-ink-muted">
              Start by finding where the hand-off breaks—not by assuming another tool is the answer.
            </p>
          </Panel>
        </div>
      </section>

      <section aria-labelledby="friction-heading" className="container-base py-14 md:py-20">
        <SectionHead
          id="friction-heading"
          eyebrow="The real problem"
          title="The friction is usually between the tools"
          lede="AEC work depends on connected decisions, models, project information and people. Improvement starts with understanding how those pieces meet."
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {FRICTION.map((item, i) => (
            <li key={item.label}>
              <Panel tone={i === 1 ? 'base' : 'alt'} className="h-full">
                <p className="font-mono text-sm text-accent-ink">0{i + 1}</p>
                <h3 className="mt-3 text-xl">{item.label}</h3>
                <p className="mt-2 text-sm text-ink-muted">{item.body}</p>
              </Panel>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="capabilities-heading" className="border-y border-rule bg-panel">
        <div className="container-base py-14 md:py-20">
          <SectionHead
            id="capabilities-heading"
            eyebrow="Capabilities"
            title="Make the next step fit your context"
            lede="Explore options by the kind of friction you recognize. The right answer may be a workflow change, an existing platform capability, a focused integration or a new tool."
            action={<Button to="/services" variant="secondary" iconRight="arrow-right">All capabilities</Button>}
          />
          <ul className="grid gap-5 md:grid-cols-3">
            {capabilities.map((capability) => {
              const track = content.trackById(capability.track);
              return (
                <li key={capability.id}>
                  <Panel interactive spotlight className="flex h-full flex-col">
                    <p className="spec-label">{track?.label}</p>
                    <h3 className="mt-3 text-xl">{capability.name}</h3>
                    <p className="mt-2 flex-1 text-sm text-ink-muted">{capability.summary}</p>
                    <Link to={`/services/${capability.track}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent-ink">
                      Explore this capability <Icon name="arrow-right" size={16} />
                    </Link>
                  </Panel>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="story-heading" className="container-base py-14 md:py-20">
        <SectionHead
          id="story-heading"
          eyebrow="A useful way to begin"
          title="From a recurring frustration to a change your team can own"
          lede="Make the current workflow visible, decide what matters, and test the smallest useful improvement. Keep the people who operate it involved throughout."
        />
        <ol className="grid gap-4 md:grid-cols-4">
          {[
            ['Notice', 'Describe the friction in the work as it happens.'],
            ['Understand', 'Map people, systems, data boundaries and exceptions.'],
            ['Shape', 'Compare options against the real constraints and desired outcome.'],
            ['Learn', 'Make a focused change, observe what improves and transfer ownership.'],
          ].map(([title, body], i) => (
            <li key={title}>
              <Panel className="h-full">
                <span className="font-mono text-sm text-accent-ink">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 text-lg">{title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{body}</p>
              </Panel>
            </li>
          ))}
        </ol>
      </section>

      {features.toolkit && (
        <section aria-labelledby="finder-heading" className="border-t border-rule bg-panel">
          <div className="container-base py-14 md:py-20">
            <SectionHead
              id="finder-heading"
              eyebrow="Start with your situation"
              title="Find a useful direction"
              lede="A few practical questions can turn a broad challenge into a clearer starting point. Recommendations focus on fit and readiness, not a purchase path."
            />
            <Reveal>
              <SolutionFinder />
            </Reveal>
          </div>
        </section>
      )}

      <section aria-labelledby="work-heading" className="border-t border-rule">
        <div className="container-base py-14 md:py-20">
          <SectionHead
            id="work-heading"
            eyebrow="Selected work"
            title="Patterns from real delivery"
            lede="Examples are shared in generalized form where client naming permission has not been confirmed."
            action={<Button to="/portfolio" variant="secondary" iconRight="arrow-right">Explore the work</Button>}
          />
          <Reveal>
            <Configurator projects={content.projects} />
          </Reveal>
        </div>
      </section>

      {features.insights && content.insights.length > 0 && (
        <section aria-labelledby="insights-heading" className="border-t border-rule bg-panel">
          <div className="container-base py-14 md:py-20">
            <SectionHead id="insights-heading" eyebrow="Field notes" title="Ideas for making technology useful" />
            <ul className="grid gap-4 md:grid-cols-3">
              {content.insights.slice(0, 3).map((article) => (
                <li key={article.id}>
                  <Panel interactive className="h-full">
                    <p className="spec-label">{article.tags.slice(0, 2).join(' · ')}</p>
                    <h3 className="mt-3 text-lg">
                      <Link to={`/insights/${article.id}`} className="hover:text-accent-ink">{article.title}</Link>
                    </h3>
                    <p className="mt-2 text-sm text-ink-muted">{article.summary}</p>
                  </Panel>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
