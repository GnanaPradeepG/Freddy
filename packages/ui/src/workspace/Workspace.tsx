import type { ReactNode } from 'react';

import { useAmbientState } from '../ambient-state/AmbientStateProvider.js';
import { cn } from '../lib/utils.js';
import { AdaptiveWorkspaceStage } from './AdaptiveWorkspaceStage.js';

export interface WorkspaceProps {
  children: ReactNode;
  className?: string;
}

/**
 * Ambient canvas for generated workspace frames.
 * Stage geometry adapts to viewport profile — portrait kiosk vs landscape desktop.
 */
export function Workspace({ children, className }: WorkspaceProps) {
  const { cssVars } = useAmbientState();

  return (
    <main
      className={cn(
        'relative flex h-full min-h-screen w-full items-center justify-center overflow-hidden',
        'transition-[background-color] duration-[800ms] ease-out',
        className,
      )}
      data-testid="workspace"
      style={{
        backgroundColor: cssVars['--ambient-canvas-bg'] ?? 'hsl(230 18% 5%)',
      }}
    >
      {/* Atmospheric field — shifts with period theme */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-[background] duration-[800ms] ease-out"
        style={{
          background:
            cssVars['--ambient-atmosphere-gradient'] ??
            'radial-gradient(ellipse 80% 55% at 50% 18%, rgba(88, 112, 138, 0.16) 0%, transparent 58%), radial-gradient(ellipse 60% 40% at 70% 80%, rgba(60, 72, 90, 0.12) 0%, transparent 55%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[12%] h-[42%] w-[70%] -translate-x-1/2 rounded-full blur-3xl transition-[background] duration-[800ms] ease-out"
        style={{
          background: `radial-gradient(circle, ${cssVars['--ambient-drift-glow'] ?? 'rgba(120, 148, 172, 0.08)'} 0%, transparent 70%)`,
          animation: 'ambient-drift 28s ease-in-out infinite',
        }}
      />

      <AdaptiveWorkspaceStage>{children}</AdaptiveWorkspaceStage>
    </main>
  );
}
