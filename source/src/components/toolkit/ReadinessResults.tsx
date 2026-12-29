import { useEffect, useRef } from 'react';
import { content } from '../../content';
import type { Assessment } from '../../content/schema';
import { encodeBrief } from '../../engine/brief/codec';
import type { ReadinessResult } from '../../engine/recommend';
import { cx } from '../../lib/cx';
import { Button } from '../Button';
import { Chip } from '../Chip';
import { Icon } from '../Icon';
import { Panel } from '../Panel';
import { CopyButton } from '../ui/CopyButton';
import { Meter } from '../ui/Stat';
import { GaugeChart } from './GaugeChart';
import { SpiderChart } from './SpiderChart';

interface ReadinessResultsProps {
  assessment: Assessment;
  result: ReadinessResult;
  encoded: string;
  onEdit: () => void;
  onRetake: () => void;
}

export function ReadinessResults({ assessment, result, encoded, onEdit, onRetake }: ReadinessResultsProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

  const { level, dimensions, nextStep, weakest } = result;
  const weakestDimension = dimensions.find((dimension) => dimension.id === weakest);
  const capability = nextStep ? content.capabilityById(nextStep.capabilityId) : undefined;
  const sorted = [...assessment.levels].sort((a, b) => a.min - b.min);
  const summary = dimensions.map((dimension) => `${dimension.label} ${dimension.score}`).join(', ');
  const scopeHref = nextStep && capability
    ? `/scope#${encodeBrief({ capabilityIds: [capability.id], platformIds: capability.platforms.map((platform) => platform.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) })}`
    : '/scope';
  const booking = content.engine.scheduling.meetingTypes.find((meeting) => meeting.id === 'adoption-review');
  const bookingTo = booking ? `/book?type=${encodeURIComponent(booking.id)}` : '/book';

  return (
    <div className="space-y-8">
      <Panel className="grid items-center gap-8 md:grid-cols-[auto_1fr] md:gap-10 md:p-8">
        <div className="mx-auto md:mx-0">
          <GaugeChart
            value={result.overall}
            ticks={sorted.slice(1).map((item) => item.min)}
            label={`Overall readiness ${result.overall} out of 100, level ${level.label}`}
          />
        </div>
        <div className="min-w-0">
          <p className="spec-label">Your result</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-2 text-3xl outline-none">{level.label}</h2>
          <p className="mt-3 max-w-prose text-ink-muted">{level.summary}</p>
          <ol className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-rule-strong bg-rule-strong sm:grid-cols-4">
            {sorted.map((item) => (
              <li key={item.id} aria-current={item.id === level.id ? 'step' : undefined} className={cx('bg-panel px-3 py-2', item.id === level.id && 'bg-accent text-on-accent')}>
                <p className="text-sm font-semibold">{item.label}</p>
                <p className={cx('font-mono text-xs', item.id === level.id ? 'opacity-80' : 'text-ink-muted')}>from {item.min}</p>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap gap-2">
            <CopyButton text={() => `${window.location.origin}${window.location.pathname}?a=${encoded}`} size="md" label="Copy link to this result" done="Link to your result copied" />
            <Button variant="ghost" icon="pencil" onClick={onEdit}>Edit answers</Button>
            <Button variant="ghost" icon="undo" onClick={onRetake}>Start again</Button>
          </div>
        </div>
      </Panel>

      <section aria-labelledby="dimension-heading" className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <h2 id="dimension-heading" className="text-2xl">Where you are strongest and weakest</h2>
          <p className="mt-2 max-w-prose text-ink-muted">Each score is the share of the maximum for the questions in that area, from 0 to 100.</p>
          <ul className="mt-6 space-y-5">
            {dimensions.map((dimension) => {
              const detail = assessment.dimensions.find((item) => item.id === dimension.id);
              return (
                <li key={dimension.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="flex items-center gap-2 font-semibold">
                      {dimension.label}
                      {dimension.id === weakest && <Chip variant="accent">Focus area</Chip>}
                    </p>
                    <p className="font-mono text-lg tabular-nums text-accent-ink">{dimension.score}</p>
                  </div>
                  <Meter value={dimension.score} max={100} label={`${dimension.label} score`} className="mt-2" />
                  {detail && <p className="mt-1.5 text-sm text-ink-muted">{detail.summary}</p>}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex justify-center">
          <SpiderChart dimensions={dimensions} label={`Scores by dimension out of 100: ${summary}`} />
        </div>
      </section>

      {nextStep && (
        <section aria-labelledby="next-step-heading" className="grid items-start gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Panel tone="alt" className="md:p-8">
            <p className="spec-label">A possible next step</p>
            <h2 id="next-step-heading" className="mt-2 text-2xl">{nextStep.headline}</h2>
            <p className="mt-3 max-w-prose text-ink-muted">{nextStep.body}</p>
            {weakestDimension && (
              <p className="mt-4 text-sm text-ink-muted">
                Suggested because {weakestDimension.label.toLowerCase()} is the lowest-scoring area in these answers.
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Button to={scopeHref} iconRight="arrow-right">Include in a brief</Button>
              <Button to={bookingTo} variant="secondary" icon="calendar">Talk through the result</Button>
            </div>
          </Panel>
          {capability && (
            <Panel>
              <p className="spec-label">Capability to explore</p>
              <h3 className="mt-2 text-xl">{capability.name}</h3>
              <p className="mt-2 text-sm text-ink-muted">{capability.nuances[0]}</p>
            </Panel>
          )}
        </section>
      )}

      <p className="flex items-start gap-2 text-sm text-ink-muted">
        <Icon name="info" className="mt-0.5 shrink-0" />
        <span>
          This is a self-assessment, not an audit. The score reflects the answers you chose; it is a starting point for discussion, not a verdict. Your answers remain in this page address and are not sent unless you choose to share the link.
        </span>
      </p>
    </div>
  );
}
