import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WorkspaceContextProvider } from '@jarvis/context';
import { BrowserRouter } from 'react-router-dom';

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

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <WorkspaceContextProvider>
        <AmbientBridge>
          <BrowserRouter>{children}</BrowserRouter>
        </AmbientBridge>
      </WorkspaceContextProvider>
    </QueryClientProvider>
  );
}
