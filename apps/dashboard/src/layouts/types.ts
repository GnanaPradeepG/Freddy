/** User-selectable dashboard presentation modes. */
export type DashboardLayoutId = 'ambient' | 'command';

export const DASHBOARD_LAYOUTS: ReadonlyArray<{
  id: DashboardLayoutId;
  label: string;
  description: string;
}> = [
  {
    id: 'ambient',
    label: 'Ambient',
    description: 'Spacious, calm glanceable display',
  },
  {
    id: 'command',
    label: 'Command',
    description: 'Information-dense personal command display',
  },
];

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayoutId = 'ambient';
