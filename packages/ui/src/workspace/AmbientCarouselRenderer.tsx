import { useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react';

import type { DisplayTier, PlacedWidget, WorkspaceFrame } from '@jarvis/shared';
import { getRenderableWidgets, toWidgetProps } from '@jarvis/shared';

import { cn } from '../lib/utils.js';

import {
  getWidgetDisplayTier,
  isOverlayWidget,
} from './displayTiers.js';
import type { ReactWidgetRegistry } from './WorkspaceRenderer.js';

export interface AmbientCarouselRendererProps {
  frame: WorkspaceFrame;
  registry: ReactWidgetRegistry;
  carouselEnabled: boolean;
  /** Secondary slide dwell time baseline in milliseconds. */
  primaryIntervalMs: number;
  reducedMotion?: boolean;
  /** Force a single-column vertical flow regardless of viewport orientation. */
  flow?: 'auto' | 'vertical';
  className?: string;
}

export interface SecondaryCarouselSlide {
  id: string;
  tier: DisplayTier;
  widgets: PlacedWidget[];
  durationMs: number;
}

const TIER1_AREA: Partial<Record<string, string>> = {
  'core.greeting': 'greeting',
  'core.clock': 'clock',
  'core.next-event': 'next',
  'core.environment': 'environment',
};

function persistentGridStyle(isPortrait: boolean, flow: 'auto' | 'vertical'): CSSProperties {
  const vertical = flow === 'vertical' || isPortrait;

  return vertical
    ? {
        gridTemplateAreas: '"greeting" "clock" "next" "environment" "secondary"',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: 'auto auto auto auto minmax(0, 1fr)',
      }
    : {
        gridTemplateAreas:
          '"greeting clock" "next next" "environment environment" "secondary secondary"',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
        gridTemplateRows: 'auto auto auto minmax(0, 1fr)',
      };
}

function groupWidgetsByTier(widgets: PlacedWidget[]): Map<DisplayTier, PlacedWidget[]> {
  const groups = new Map<DisplayTier, PlacedWidget[]>([
    [1, []],
    [2, []],
    [3, []],
  ]);

  for (const widget of widgets) {
    const tier = getWidgetDisplayTier(widget);
    if (tier == null) {
      continue;
    }
    groups.get(tier)?.push(widget);
  }

  return groups;
}

/** Build secondary carousel slides — tier 1 is never included (persistent shell). */
export function buildSecondarySlides(
  tier2: PlacedWidget[],
  tier3: PlacedWidget[],
  carouselEnabled: boolean,
  primaryIntervalMs: number,
): SecondaryCarouselSlide[] {
  if (!carouselEnabled) {
    return [];
  }

  const slides: SecondaryCarouselSlide[] = [];
  const todayWidgets = tier2.filter((widget) =>
    ['core.today-summary', 'core.tasks'].includes(widget.widgetTypeId),
  );
  const contextWidgets = tier2.filter((widget) =>
    ['core.reminders', 'core.suggestion', 'core.rotating-info'].includes(widget.widgetTypeId),
  );

  if (todayWidgets.length > 0) {
    slides.push({
      id: 'secondary-today',
      tier: 2,
      widgets: todayWidgets,
      durationMs: Math.round(primaryIntervalMs * 0.42),
    });
  }

  if (contextWidgets.length > 0) {
    slides.push({
      id: 'secondary-context',
      tier: 2,
      widgets: contextWidgets,
      durationMs: Math.round(primaryIntervalMs * 0.32),
    });
  }

  if (tier3.length > 0) {
    slides.push({
      id: 'secondary-status',
      tier: 3,
      widgets: tier3,
      durationMs: Math.round(primaryIntervalMs * 0.35),
    });
  }

  return slides;
}

function WallWidgetCell({
  widget,
  registry,
  areaClass,
  clip = false,
  className,
}: {
  widget: PlacedWidget;
  registry: ReactWidgetRegistry;
  areaClass?: string | undefined;
  clip?: boolean;
  className?: string;
}) {
  const Component = registry.resolve(widget.widgetTypeId);
  if (!Component) {
    return null;
  }

  const gridArea = areaClass ? { gridArea: areaClass } : undefined;

  return (
    <div
      className={cn(
        'relative z-10 flex min-h-0 min-w-0 flex-col justify-start',
        clip && 'overflow-hidden',
        className,
      )}
      style={gridArea}
      data-display-tier={getWidgetDisplayTier(widget) ?? undefined}
      data-instance-id={widget.instanceId}
      data-widget-type={widget.widgetTypeId}
    >
      <div className="min-h-0 min-w-0 max-w-full [&>div]:!h-auto [&>div]:!min-h-0 [&>div]:!px-0 [&>div]:!py-0">
        <Component {...toWidgetProps(widget)} />
      </div>
    </div>
  );
}

function SecondaryWidgetGrid({
  tier,
  widgets,
  registry,
  className,
}: {
  tier: DisplayTier;
  widgets: PlacedWidget[];
  registry: ReactWidgetRegistry;
  className?: string;
}) {
  const gridClass =
    tier === 2
      ? 'grid-cols-1 auto-rows-min content-start'
      : 'grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] auto-rows-min content-end opacity-[0.92]';

  return (
    <div
      className={cn(
        'grid w-full min-h-0 min-w-0 gap-[var(--spacing-gap)] overflow-hidden',
        gridClass,
        className,
      )}
      data-carousel-tier={tier}
    >
      {widgets.map((widget) => (
        <WallWidgetCell clip key={widget.instanceId} registry={registry} widget={widget} />
      ))}
    </div>
  );
}

function SecondaryCarousel({
  slides,
  registry,
  reducedMotion,
}: {
  slides: SecondaryCarouselSlide[];
  registry: ReactWidgetRegistry;
  reducedMotion: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const current = slides[activeIndex];
    if (!current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, current.durationMs);

    return () => window.clearTimeout(timer);
  }, [activeIndex, slides]);

  useEffect(() => {
    setActiveIndex(0);
  }, [slides]);

  if (slides.length === 0) {
    return null;
  }

  if (slides.length === 1) {
    const slide = slides[0];
    if (!slide) {
      return null;
    }

    return (
      <SecondaryWidgetGrid registry={registry} tier={slide.tier} widgets={slide.widgets} />
    );
  }

  return (
    <div className="relative h-full min-h-0 w-full overflow-hidden" data-testid="secondary-carousel">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          aria-hidden={index !== activeIndex}
          className={cn(
            'absolute inset-0 min-h-0 overflow-hidden opacity-0 pointer-events-none transition-opacity duration-[1400ms] ease-[var(--ease-ambient,cubic-bezier(0.22,1,0.36,1))]',
            index === activeIndex && 'opacity-100 pointer-events-auto',
            reducedMotion && 'duration-[0.01ms]',
          )}
          data-carousel-slide={slide.tier}
          data-carousel-slide-active={index === activeIndex ? 'true' : 'false'}
        >
          <SecondaryWidgetGrid registry={registry} tier={slide.tier} widgets={slide.widgets} />
        </div>
      ))}
    </div>
  );
}

function StaticSecondaryGrid({
  tier2,
  tier3,
  registry,
}: {
  tier2: PlacedWidget[];
  tier3: PlacedWidget[];
  registry: ReactWidgetRegistry;
}) {
  const widgets = [...tier2, ...tier3];
  if (widgets.length === 0) {
    return null;
  }

  return (
    <div
      className="flex h-full min-h-[8rem] w-full min-w-0 flex-col justify-end gap-[var(--spacing-gap)]"
      data-testid="secondary-static"
    >
      {tier2.length > 0 ? (
        <SecondaryWidgetGrid registry={registry} tier={2} widgets={tier2} />
      ) : null}
      {tier3.length > 0 ? (
        <SecondaryWidgetGrid registry={registry} tier={3} widgets={tier3} />
      ) : null}
    </div>
  );
}

function PersistentPrimaryShell({
  tier1,
  tier2,
  tier3,
  registry,
  isPortrait,
  flow,
  carouselEnabled,
  secondarySlides,
  reducedMotion,
}: {
  tier1: PlacedWidget[];
  tier2: PlacedWidget[];
  tier3: PlacedWidget[];
  registry: ReactWidgetRegistry;
  isPortrait: boolean;
  flow: 'auto' | 'vertical';
  carouselEnabled: boolean;
  secondarySlides: SecondaryCarouselSlide[];
  reducedMotion: boolean;
}) {
  const secondaryContent = carouselEnabled ? (
    <SecondaryCarousel reducedMotion={reducedMotion} registry={registry} slides={secondarySlides} />
  ) : (
    <StaticSecondaryGrid registry={registry} tier2={tier2} tier3={tier3} />
  );

  return (
    <div
      className="grid h-full w-full min-h-0 min-w-0 overflow-hidden content-start gap-[clamp(1.75rem,5vh,4rem)] p-[var(--spacing-region-y)_var(--spacing-region-x)]"
      data-carousel-layer="persistent"
      data-flow={flow === 'vertical' ? 'vertical' : isPortrait ? 'portrait' : 'landscape'}
      style={persistentGridStyle(isPortrait, flow)}
    >
      {tier1.map((widget) => {
        const areaName = TIER1_AREA[widget.widgetTypeId];
        return (
          <WallWidgetCell
            key={widget.instanceId}
            areaClass={areaName}
            registry={registry}
            widget={widget}
          />
        );
      })}
      <div
        className="relative z-0 flex min-h-0 min-w-0 flex-col justify-end overflow-hidden isolate"
        style={{ gridArea: 'secondary' }}
      >
        {secondaryContent}
      </div>
    </div>
  );
}

function OverlayWidgets({
  widgets,
  registry,
}: {
  widgets: PlacedWidget[];
  registry: ReactWidgetRegistry;
}) {
  if (widgets.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-50 [&>*]:pointer-events-auto">
      {widgets.map((widget) => {
        const Component = registry.resolve(widget.widgetTypeId);
        if (!Component) {
          return null;
        }

        return (
          <div
            key={widget.instanceId}
            className="absolute inset-0"
            data-instance-id={widget.instanceId}
            data-widget-type={widget.widgetTypeId}
          >
            <Component {...toWidgetProps(widget)} />
          </div>
        );
      })}
    </div>
  );
}

/** Wall display — persistent primary shell with crossfading secondary carousel. */
export function AmbientCarouselRenderer({
  frame,
  registry,
  carouselEnabled,
  primaryIntervalMs,
  reducedMotion = false,
  flow = 'auto',
  className,
}: AmbientCarouselRendererProps) {
  const widgets = getRenderableWidgets(frame);
  const overlayWidgets = widgets.filter(isOverlayWidget);
  const contentWidgets = widgets.filter((widget) => !isOverlayWidget(widget));
  const tierGroups = useMemo(() => groupWidgetsByTier(contentWidgets), [contentWidgets]);

  const tier1 = tierGroups.get(1) ?? [];
  const tier2 = tierGroups.get(2) ?? [];
  const tier3 = tierGroups.get(3) ?? [];

  const secondarySlides = useMemo(
    () => buildSecondarySlides(tier2, tier3, carouselEnabled, primaryIntervalMs),
    [carouselEnabled, primaryIntervalMs, tier2, tier3],
  );

  const isPortrait = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener('resize', onStoreChange);
      window.addEventListener('orientationchange', onStoreChange);
      return () => {
        window.removeEventListener('resize', onStoreChange);
        window.removeEventListener('orientationchange', onStoreChange);
      };
    },
    () => window.innerHeight >= window.innerWidth,
    () => true,
  );

  return (
    <section
      className={cn('relative h-full w-full overflow-hidden', className)}
      data-frame-id={frame.frameId}
      data-testid="ambient-carousel-renderer"
    >
      <PersistentPrimaryShell
        carouselEnabled={carouselEnabled}
        flow={flow}
        isPortrait={isPortrait}
        reducedMotion={reducedMotion}
        registry={registry}
        secondarySlides={secondarySlides}
        tier1={tier1}
        tier2={tier2}
        tier3={tier3}
      />
      <OverlayWidgets registry={registry} widgets={overlayWidgets} />
    </section>
  );
}
