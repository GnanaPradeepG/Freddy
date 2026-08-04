import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';

import { DevConsoleLazy } from '../features/dev/DevConsoleLazy';
import { WorkspaceContextProvider } from '../runtime';
import { AmbientBridge } from './AmbientBridge';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

interface AppProvidersProps {
  children: React.ReactNode;
}

/**
 * Production provider tree.
 *
 * Developer Console mounts only when `import.meta.env.DEV` is true.
 * The console module is loaded via a DEV-gated dynamic import so production
 * builds never ship the diagnostics UI or mock debug controller.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <WorkspaceContextProvider>
        <AmbientBridge>
          <BrowserRouter>
            {children}
            {import.meta.env.DEV ? <DevConsoleLazy /> : null}
          </BrowserRouter>
        </AmbientBridge>
      </WorkspaceContextProvider>
    </QueryClientProvider>
  );
}
