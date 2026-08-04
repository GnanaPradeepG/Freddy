import type { ReactNode } from 'react';

import { cn } from '../lib/utils.js';

export interface WorkspaceProps {
  children: ReactNode;
  className?: string;
}

/** Ambient canvas container for generated workspace frames. */
export function Workspace({ children, className }: WorkspaceProps) {
  return (
    <main
      className={cn(
        'bg-background relative min-h-screen overflow-hidden',
        'bg-[radial-gradient(ellipse_at_top,_rgba(56,89,120,0.25)_0%,_transparent_55%)]',
        className,
      )}
      data-testid="workspace"
    >
      {children}
    </main>
  );
}
