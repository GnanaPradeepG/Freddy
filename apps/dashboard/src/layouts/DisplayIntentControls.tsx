import { DISPLAY_INTENTS } from '@jarvis/shared';
import type { DisplayIntentSetting, ReadabilityPreview } from '@jarvis/ui';

import { useDashboardPreferences } from '@/shared/stores/dashboard-preferences';

import styles from '../features/dev/DevConsole.module.css';

const DISPLAY_INTENT_OPTIONS: { id: DisplayIntentSetting; label: string; hint: string }[] = [
  { id: 'auto', label: 'Auto', hint: 'Viewport + device hint' },
  ...DISPLAY_INTENTS.map((intent) => ({
    id: intent,
    label: intent.charAt(0).toUpperCase() + intent.slice(1),
    hint:
      intent === 'wall'
        ? 'Across-room glanceable'
        : intent === 'console'
          ? 'Dense dev preview'
          : `${intent} presentation`,
  })),
];

const READABILITY_PREVIEW_OPTIONS: {
  id: ReadabilityPreview;
  label: string;
  hint: string;
}[] = [
  { id: 'normal', label: 'Normal', hint: 'Profile defaults' },
  { id: 'wall-display', label: 'Wall display', hint: 'Across-room hierarchy' },
  { id: 'far-view', label: 'Far view', hint: 'Several meters away' },
];

/**
 * Display intent and carousel controls for the Developer Console.
 */
export function DisplayIntentControls() {
  const displayIntent = useDashboardPreferences((state) => state.displayIntent);
  const carouselEnabled = useDashboardPreferences((state) => state.carouselEnabled);
  const carouselIntervalMs = useDashboardPreferences((state) => state.carouselIntervalMs);
  const previewWallMode = useDashboardPreferences((state) => state.previewWallMode);
  const readabilityPreview = useDashboardPreferences((state) => state.readabilityPreview);
  const setDisplayIntent = useDashboardPreferences((state) => state.setDisplayIntent);
  const setCarouselEnabled = useDashboardPreferences((state) => state.setCarouselEnabled);
  const setCarouselIntervalMs = useDashboardPreferences((state) => state.setCarouselIntervalMs);
  const setPreviewWallMode = useDashboardPreferences((state) => state.setPreviewWallMode);
  const setReadabilityPreview = useDashboardPreferences((state) => state.setReadabilityPreview);

  return (
    <div className={styles.controlStack}>
      <div
        className={`${styles.segmented} ${styles.segmentedIntent}`}
        role="radiogroup"
        aria-label="Display intent"
      >
        {DISPLAY_INTENT_OPTIONS.map((option) => {
          const selected = displayIntent === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`${styles.segment} ${selected ? styles.segmentActive : ''}`}
              onClick={() => setDisplayIntent(option.id)}
            >
              <span className={styles.segmentLabel}>{option.label}</span>
              <span className={styles.segmentHint}>{option.hint}</span>
            </button>
          );
        })}
      </div>

      <div
        className={`${styles.segmented} ${styles.segmentedIntent}`}
        role="radiogroup"
        aria-label="Readability preview"
      >
        {READABILITY_PREVIEW_OPTIONS.map((option) => {
          const selected = readabilityPreview === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`${styles.segment} ${selected ? styles.segmentActive : ''}`}
              onClick={() => setReadabilityPreview(option.id)}
            >
              <span className={styles.segmentLabel}>{option.label}</span>
              <span className={styles.segmentHint}>{option.hint}</span>
            </button>
          );
        })}
      </div>

      <label className={styles.toggleRow}>
        <input
          checked={previewWallMode}
          type="checkbox"
          onChange={(event) => setPreviewWallMode(event.target.checked)}
        />
        <span>Preview wall mode</span>
      </label>

      <label className={styles.toggleRow}>
        <input
          checked={carouselEnabled}
          type="checkbox"
          onChange={(event) => setCarouselEnabled(event.target.checked)}
        />
        <span>Passive carousel (wall)</span>
      </label>

      <label className={styles.fieldRow}>
        <span className={styles.fieldLabel}>Primary slide interval</span>
        <input
          className={styles.fieldInput}
          max={60}
          min={8}
          step={1}
          type="number"
          value={Math.round(carouselIntervalMs / 1000)}
          onChange={(event) => {
            const seconds = Number(event.target.value);
            if (Number.isFinite(seconds)) {
              setCarouselIntervalMs(seconds * 1000);
            }
          }}
        />
        <span className={styles.fieldSuffix}>sec</span>
      </label>
    </div>
  );
}
