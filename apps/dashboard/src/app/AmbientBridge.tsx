import { deriveContextMessage, useWorkspaceContext } from '@jarvis/context';
import type { WorkspaceContext } from '@jarvis/shared';
import { AmbientStateProvider } from '@jarvis/ui';

interface AmbientBridgeProps {
  children: React.ReactNode;
}

/**
 * Bridges WorkspaceContext → ambient presentation (theme, greeting atmosphere).
 * Widget data still comes only from WorkspaceContext.
 */
export function AmbientBridge({ children }: AmbientBridgeProps) {
  const context = useWorkspaceContext();

  return (
    <AmbientStateProvider
      date={context.now}
      overrides={toAmbientOverrides(context)}
      simulateListening={false}
    >
      {children}
    </AmbientStateProvider>
  );
}

function toAmbientOverrides(context: WorkspaceContext) {
  return {
    listening: context.listeningState,
    statusMessage: deriveContextMessage(context),
  };
}
