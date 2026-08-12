import { DASHBOARD_LAYOUTS } from '@/layouts/types';
import { useDashboardPreferences } from '@/shared/stores/dashboard-preferences';

import styles from '../features/dev/DevConsole.module.css';

/**
 * Dashboard layout preference control for the Developer Console.
 * Updates take effect immediately; preference persists via localStorage.
 */
export function LayoutSelector() {
  const layoutId = useDashboardPreferences((state) => state.layoutId);
  const setLayoutId = useDashboardPreferences((state) => state.setLayoutId);

  return (
    <div className={styles.segmented} role="radiogroup" aria-label="Dashboard layout">
      {DASHBOARD_LAYOUTS.map((layout) => {
        const selected = layoutId === layout.id;
        return (
          <button
            key={layout.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`${styles.segment} ${selected ? styles.segmentActive : ''}`}
            onClick={() => setLayoutId(layout.id)}
          >
            <span className={styles.segmentLabel}>{layout.label}</span>
            <span className={styles.segmentHint}>{layout.description}</span>
          </button>
        );
      })}
    </div>
  );
}
