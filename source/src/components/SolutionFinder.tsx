import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { content } from '../content';
import { encodeBrief } from '../engine/brief/codec';
import { recommend } from '../engine/recommend';
import { track } from '../engine/react/instances';
import { cx } from '../lib/cx';
import { Button } from './Button';
import { Icon, isIconName } from './Icon';
import { Panel } from './Panel';

const { finder } = content;
const TOTAL = finder.questions.length;

function toId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Guided discovery flow. Recommendations point to capability briefs, never commercial packages. */
export function SolutionFinder({ id = 'find', className }: { id?: string; className?: string }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const focusRef = useRef<HTMLElement | null>(null);
  const moved = useRef(false);
  const setFocusTarget = (element: HTMLElement | null) => { focusRef.current = element; };
  const done = step >= TOTAL;
  const question = finder.questions[step];
  const recommendation = useMemo(
    () => recommend(finder, answers, content.capabilities.map((item) => item.id)),
    [answers],
  );
  const ranked = [recommendation.primary, ...recommendation.alternatives].filter((item) => item !== null);
  const primaryRank = recommendation.primary;
  const primary = primaryRank ? content.capabilityById(primaryRank.capabilityId) : undefined;
  const situationId = answers.situation;

  useEffect(() => {
    if (moved.current) focusRef.current?.focus();
  }, [step]);

  const choose = (questionId: string, optionId: string) => {
    if (recommendation.answered === 0) track('finder-used');
    moved.current = true;
    setAnswers((current) => ({ ...current, [questionId]: optionId }));
    setStep((current) => Math.min(current + 1, TOTAL));
  };
  const go = (to: number) => {
    moved.current = true;
    setStep(Math.max(0, Math.min(to, TOTAL)));
  };
  const reset = () => {
    moved.current = true;
    setAnswers({});
    setStep(0);
  };

  const briefHref = () => {
    if (!primary) return '/scope';
    const selected = (ranked.length ? ranked : [{ capabilityId: primary.id }]).map((item) => item.capabilityId);
    const platforms = [...new Set(selected.flatMap((capabilityId) => content.capabilityById(capabilityId)?.platforms ?? []))];
    const persona = primary.personas[0];
    const token = encodeBrief({
      ...(persona && { personaId: toId(persona) }),
      ...(situationId && { situationId }),
      capabilityIds: selected,
      platformIds: platforms.map(toId),
    });
    return `/scope#${token}`;
  };

  return (
    <Panel id={id} spotlight className={cx('scroll-mt-24 p-0', className)} aria-label="Workflow opportunity finder">
      <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3">
        <span className="spec-label">Workflow opportunity finder</span>
        <ol className="flex items-center gap-1.5" aria-label="Progress">
          {finder.questions.map((item, index) => {
            const answered = Boolean(answers[item.id]);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => go(index)}
                  disabled={!answered && index > step}
                  aria-current={index === step && !done ? 'step' : undefined}
                  aria-label={`Question ${index + 1} of ${TOTAL}${answered ? ', answered' : ''}`}
                  className="group flex size-6 items-center justify-center disabled:cursor-default"
                >
                  <span className={cx(
                    'block h-1.5 w-6 rounded-sm transition-colors duration-300 ease-standard',
                    index === step && !done ? 'bg-accent' : answered ? 'bg-accent/60' : 'bg-rule-strong',
                  )} />
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="px-5 py-6 md:px-8 md:py-8">
        <AnimatePresence mode="wait" initial={false}>
          {!done && question && (
            <m.div key={question.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <fieldset>
                <legend ref={setFocusTarget} tabIndex={-1} className="text-xl font-semibold text-ink outline-none md:text-2xl">
                  {question.prompt}
                </legend>
                {question.hint && <p className="mt-1.5 text-sm text-ink-muted">{question.hint}</p>}
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {question.options.map((option) => (
                    <label
                      key={option.id}
                      className="group relative flex min-h-14 cursor-pointer items-start gap-3 rounded-sm border border-rule-strong bg-panel p-4 transition-colors duration-300 ease-standard hover:border-accent hover:bg-panel-alt has-[:checked]:border-accent has-[:checked]:bg-panel-alt has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus"
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option.id}
                        checked={answers[question.id] === option.id}
                        onChange={() => choose(question.id, option.id)}
                        className="sr-only"
                      />
                      {isIconName(option.icon) && <Icon name={option.icon} className="mt-0.5 shrink-0 text-accent-ink" />}
                      <span>
                        <span className="block font-semibold text-ink">{option.label}</span>
                        {option.hint && <span className="mt-0.5 block text-sm text-ink-muted">{option.hint}</span>}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  {step > 0 && <Button variant="ghost" size="sm" icon="arrow-left" onClick={() => go(step - 1)}>Back</Button>}
                  {answers[question.id] && <Button variant="secondary" size="sm" iconRight="arrow-right" onClick={() => go(step + 1)}>Next</Button>}
                </div>
                <p role="status" aria-live="polite" className="text-sm text-ink-muted">
                  {primary ? <>Leading direction: <span className="font-semibold text-ink">{primary.name}</span></> : `Question ${step + 1} of ${TOTAL}`}
                </p>
              </div>
            </m.div>
          )}

          {done && primary && (
            <m.div key="result" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
              <h3 ref={setFocusTarget} tabIndex={-1} className="spec-label outline-none">A direction to explore</h3>
              <div className="mt-3 grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <div>
                  <h4 className="text-2xl">{primary.name}</h4>
                  <p className="mt-2 text-ink-muted">{primary.summary}</p>
                  {situationId && (
                    <p className="mt-4 text-sm text-ink-muted">
                      <span className="spec-label mr-2">Based on your situation</span>
                      {finder.questions.find((item) => item.id === 'situation')?.options.find((item) => item.id === situationId)?.label}
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button to={briefHref()} iconRight="arrow-right">Shape an engagement brief</Button>
                    <Button to="/book" variant="secondary" icon="calendar">Talk it through</Button>
                  </div>
                </div>
                <div className="rounded-sm border border-rule bg-panel-alt p-5">
                  <p className="spec-label">Other directions to consider</p>
                  <ul className="mt-3 space-y-3">
                    {(ranked.slice(1).length
                      ? ranked.slice(1).map((item) => content.capabilityById(item.capabilityId)).filter((item) => item !== undefined)
                      : content.capabilities.filter((item) => item.id !== primary.id).slice(0, 2)
                    ).map((item) => (
                      <li key={item.id}>
                        <p className="font-semibold">{item.name}</p>
                        <p className="mt-1 text-sm text-ink-muted">{item.opportunity}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-6"><Button variant="ghost" size="sm" icon="undo" onClick={reset}>Start over</Button></div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </Panel>
  );
}
