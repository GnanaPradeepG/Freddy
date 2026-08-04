import { useWorkspaceContext } from '../runtime';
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
      overrides={{
        listening: context.listeningState,
        statusMessage: context.statusMessage,
        period: context.periodOfDay,
        theme: context.theme,
        animationIntensity: context.animationIntensity,
      }}
      simulateListening={false}
    >
      {children}
    </AmbientStateProvider>
  );
}
