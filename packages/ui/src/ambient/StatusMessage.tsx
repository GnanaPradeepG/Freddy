import { DisplayText } from './DisplayText.js';
import { useAmbientState } from '../ambient-state/AmbientStateProvider.js';
import { cn } from '../lib/utils.js';

export interface StatusMessageProps {
  /** Override the ambient status message. */
  message?: string;
  className?: string;
  testId?: string;
}

/** Contextual status line driven by the Ambient State Engine. */
export function StatusMessage({ message, className, testId }: StatusMessageProps) {
  const { statusMessage, isTransitioning } = useAmbientState();
  const text = message ?? statusMessage;

  return (
    <DisplayText
      as="p"
      className={cn(
        'transition-opacity duration-700 ease-out',
        isTransitioning ? 'opacity-70' : 'opacity-100',
        className,
      )}
      data-testid={testId}
      size="body"
      tone="secondary"
    >
      {text}
    </DisplayText>
  );
}
