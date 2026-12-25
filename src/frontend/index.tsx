import './index.css';
import './aero.css';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { ContextFiltersProvider } from './global/contexts/ContextFiltersProvider';
import { ContextStateRunnerProvider } from './global/contexts/ContextStateRunnerProvider';
import { ContextUserDataProvider } from './global/contexts/ContextUserDataProvider';
import { App } from './app';
import { ErrorScreen } from '@/components/organisms/ErrorScreen';
import { ContextGlobalDataProvider } from './global/contexts/ContextGlobalUtiLDataProvider';
import { ContextInLoadingProvider } from '@/global/contexts/ContextInLoadingProvider';
import { ContextPaginationProvider } from '@/global/contexts/ContextPaginationProvider';
import { ContextInputProvider } from '@/global/contexts/ContextInputProvider';

const root = createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <ErrorScreen>
      <ContextGlobalDataProvider>
        <ContextFiltersProvider>
          <ContextStateRunnerProvider>
            <ContextUserDataProvider>
              <ContextInLoadingProvider>
                <ContextPaginationProvider>
                  <ContextInputProvider>
                    <App />
                  </ContextInputProvider>
                </ContextPaginationProvider>
              </ContextInLoadingProvider>
            </ContextUserDataProvider>
          </ContextStateRunnerProvider>
        </ContextFiltersProvider>
      </ContextGlobalDataProvider>
    </ErrorScreen>
  </React.StrictMode>,
);
