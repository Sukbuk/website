import { useEffect, useRef, type ReactNode } from 'react';
import { content } from '../../content';
import { cx } from '../../lib/cx';
import { Button } from '../Button';
import { Icon } from '../Icon';

export interface SentResult {
  draftUrl: string;
}

interface LeadOutcomeProps {
  result: SentResult;
  what: string;
  className?: string;
  children?: ReactNode;
}

/** Clearly distinguishes preparing an email from actually sending it. */
export function LeadOutcome({ result, what, className, children }: LeadOutcomeProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      aria-live="polite"
      className={cx('rounded-lg border border-accent bg-panel p-5 outline-none sm:p-6', className)}
    >
      <div className="flex items-start gap-3">
        <Icon name="mail-check" size={24} className="mt-0.5 shrink-0 text-accent-ink" />
        <div className="min-w-0">
          <h3 className="text-lg">One more step: send the email</h3>
          <p className="mt-2 text-ink-muted">
            Your {what} is ready, but nothing has been sent. Review the draft in your email app and press send.
          </p>
          <Button href={result.draftUrl} size="lg" icon="mail-check" className="mt-4 w-full sm:w-auto">
            Open email draft
          </Button>
          <p className="mt-3 text-sm text-ink-muted">
            If nothing opens, write to <a href={`mailto:${content.site.email}`} className="font-medium text-accent-ink underline underline-offset-2">{content.site.email}</a>.
          </p>
          {children}
        </div>
      </div>
    </div>
  );
}
