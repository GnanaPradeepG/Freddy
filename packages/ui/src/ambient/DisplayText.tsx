import type { ElementType, ReactNode } from 'react';

import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/utils.js';

const displayTextVariants = cva('tracking-[-0.03em]', {
  variants: {
    size: {
      hero: 'text-[clamp(2.75rem,8vw,5.5rem)] font-light leading-[1.05]',
      display: 'text-[clamp(3.5rem,12vw,7.5rem)] font-extralight leading-[0.95] tabular-nums',
      title: 'text-[clamp(1.75rem,4.5vw,2.75rem)] font-light leading-tight',
      body: 'text-[clamp(1.05rem,2.2vw,1.35rem)] font-light leading-relaxed',
      quiet: 'text-[clamp(0.95rem,1.8vw,1.15rem)] font-light leading-relaxed',
    },
    tone: {
      primary: 'text-ambient-primary',
      secondary: 'text-ambient-secondary',
      tertiary: 'text-ambient-tertiary',
    },
    family: {
      display: 'font-display',
      data: 'font-data',
    },
  },
  defaultVariants: {
    size: 'title',
    tone: 'primary',
    family: 'display',
  },
});

export interface DisplayTextProps extends VariantProps<typeof displayTextVariants> {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}

/** Large, elegant typography for ambient glanceable content. */
export function DisplayText({
  children,
  as: Component = 'p',
  size,
  tone,
  family,
  className,
}: DisplayTextProps) {
  return (
    <Component className={cn(displayTextVariants({ size, tone, family }), className)}>
      {children}
    </Component>
  );
}
