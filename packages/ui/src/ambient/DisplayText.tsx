import type { ElementType, ReactNode } from 'react';

import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/utils.js';

const displayTextVariants = cva('tracking-[-0.03em]', {
  variants: {
    size: {
      hero: 'text-[length:var(--type-hero)] font-light leading-[1.05]',
      display: 'text-[length:var(--type-display)] font-extralight leading-[0.95] tabular-nums',
      title: 'text-[length:var(--type-title)] font-light leading-tight',
      body: 'text-[length:var(--type-body)] font-light leading-relaxed',
      quiet: 'text-[length:var(--type-quiet)] font-light leading-relaxed',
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
