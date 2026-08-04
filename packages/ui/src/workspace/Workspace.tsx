import type { ReactNode } from 'react';

import { cn } from '../lib/utils.js';

export interface WorkspaceProps {
  children: ReactNode;
  className?: string;
}

/**
 * Ambient canvas for generated workspace frames.
 * Portrait-first stage (1080×1920 target) centered on any viewport.
 */
export function Workspace({ children, className }: WorkspaceProps) {
  return (
    <main
      className={cn(
        'relative flex h-full min-h-screen w-full items-center justify-center overflow-hidden',
        'bg-[hsl(230_18%_5%)]',
        className,
      )}
      data-testid="workspace"
    >
      {/* Atmospheric field — extremely subtle, never neon */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 18%, rgba(88, 112, 138, 0.16) 0%, transparent 58%), radial-gradient(ellipse 60% 40% at 70% 80%, rgba(60, 72, 90, 0.12) 0%, transparent 55%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[12%] h-[42%] w-[70%] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(120, 148, 172, 0.08) 0%, transparent 70%)',
          animation: 'ambient-drift 28s ease-in-out infinite',
        }}
      />

      {/* Portrait stage — 9:16, capped at 1080×1920 */}
      <div
        className={cn(
          'relative z-10 overflow-hidden',
          'h-[min(100dvh,1920px)] w-[min(100vw,calc(100dvh*9/16),1080px)]',
        )}
        data-testid="workspace-stage"
      >
        {children}
      </div>
    </main>
  );
}
