import { AmbientLayout, CommandLayout } from '@/layouts';
import { useDashboardPreferences } from '@/shared/stores/dashboard-preferences';

/**
 * Dashboard home — switches presentation layouts over the same WorkspaceContext.
 */
export function HomePage() {
  const layoutId = useDashboardPreferences((state) => state.layoutId);

  if (layoutId === 'command') {
    return <CommandLayout />;
  }

  return <AmbientLayout />;
}
