import { useMemo, useState } from 'react';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { Panel } from '../components/Panel';
import { CtaBand } from '../components/ui/CtaBand';
import { PageHero } from '../components/ui/PageHero';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function Opportunity() {
  const [people, setPeople] = useState(5);
  const [cycles, setCycles] = useState(4);
  const [minutes, setMinutes] = useState(20);
  const [addressable, setAddressable] = useState(35);
  const weeklyHours = useMemo(() => Math.max(0, people * cycles * minutes / 60), [people, cycles, minutes]);
  const possibleHours = weeklyHours * addressable / 100;

  return (
    <>
      <PageHero
        compact
        eyebrow="Toolkit · Opportunity sizer"
        title="Make recurring work visible"
        lede="Explore how much team capacity is tied to a repeatable workflow. This is a conversation aid, not a savings forecast or promise."
        actions={<Button to="/toolkit" variant="ghost" icon="arrow-left">All tools</Button>}
      />
      <section className="container-base grid gap-8 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
        <Panel aria-label="Workflow capacity inputs" className="space-y-6">
          <div>
            <h2 className="text-xl">Describe the repeat work</h2>
            <p className="mt-2 text-sm text-ink-muted">Use a representative week. Estimates are only as useful as the assumptions behind them.</p>
          </div>
          <Field
            label="People involved"
            name="people"
            type="number"
            min={1}
            max={500}
            value={people}
            onChange={(event) => setPeople(clamp(Number(event.target.value) || 0, 1, 500))}
            hint="How many people regularly perform this workflow?"
          />
          <Field
            label="Repeat cycles per person each week"
            name="cycles"
            type="number"
            min={1}
            max={1000}
            value={cycles}
            onChange={(event) => setCycles(clamp(Number(event.target.value) || 0, 1, 1000))}
          />
          <Field
            label="Effort per cycle (minutes)"
            name="minutes"
            type="number"
            min={1}
            max={1440}
            value={minutes}
            onChange={(event) => setMinutes(clamp(Number(event.target.value) || 0, 1, 1440))}
          />
          <label className="grid gap-2 text-sm font-medium">
            Share of effort you think could be addressed: {addressable}%
            <input
              type="range"
              min={10}
              max={80}
              step={5}
              value={addressable}
              onChange={(event) => setAddressable(Number(event.target.value))}
              className="accent-[var(--accent)]"
            />
            <span className="text-xs font-normal text-ink-muted">A starting assumption to test—not an automation target or guaranteed outcome.</span>
          </label>
        </Panel>

        <Panel tone="alt" className="lg:sticky lg:top-20 lg:self-start">
          <p className="spec-label">Illustrative capacity signal</p>
          <p className="mt-4 font-mono text-5xl font-medium tabular-nums text-accent-ink">{weeklyHours.toFixed(1)}</p>
          <p className="mt-1 text-ink-muted">team hours associated with this workflow each week</p>
          <div className="mt-7 border-t border-rule pt-5">
            <p className="spec-label">Addressable in your scenario</p>
            <p className="mt-2 text-3xl font-mono tabular-nums">{possibleHours.toFixed(1)} hrs/week</p>
            <p className="mt-2 text-sm text-ink-muted">
              Based on your {addressable}% assumption. Validate the actual work, exceptions, quality requirements and adoption constraints with the people doing it.
            </p>
          </div>
          <div className="mt-6 flex items-start gap-2 border-t border-rule pt-4 text-sm text-ink-muted">
            <Icon name="info" className="mt-0.5 shrink-0" />
            <p>Capacity is not the same as cash savings. Some work should remain human-led, and released capacity may be used elsewhere.</p>
          </div>
          <Button to="/scope" className="mt-6 w-full" iconRight="arrow-right">Map the workflow</Button>
        </Panel>
      </section>
      <CtaBand />
    </>
  );
}
