import { content } from '../../content';
import { features } from '../../engine/react/instances';
import { Button } from '../Button';

/** Closing call to action shared by every page: describe the workflow or start a conversation. */
export function CtaBand({ title = 'Start with the workflow, not the tool', lede }: { title?: string; lede?: string }) {
  const { nav } = content.engine;
  return (
    <section aria-labelledby="cta-heading" className="border-t border-rule bg-panel">
      <div className="container-base flex flex-col gap-6 py-14 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 id="cta-heading">{title}</h2>
          <p className="mt-3 text-ink-muted">
            {lede ?? 'Describe where work gets stuck. We can shape a useful next step around your context, constraints and existing tools.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button to={nav.cta.to} size="lg" iconRight="arrow-right">{nav.cta.label}</Button>
          {features.booking && (
            <Button to={nav.secondaryCta.to} variant="secondary" size="lg" icon="calendar">{nav.secondaryCta.label}</Button>
          )}
        </div>
      </div>
    </section>
  );
}
