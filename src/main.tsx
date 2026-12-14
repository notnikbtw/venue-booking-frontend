import '@/instrument.ts';
import * as Sentry from '@sentry/react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '@api/store.ts';
import '@/index.css';
import AppRoutes from '@/AppRoutes';
import CrashFallback from '@components/common/CrashFallback';

createRoot(document.getElementById('root')!).render(
  // Also catches a lazy page whose chunk no longer exists after a redeploy,
  // and offers a reload that fetches the new version.
  <Sentry.ErrorBoundary fallback={<CrashFallback />}>
    <Provider store={store}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Provider>
  </Sentry.ErrorBoundary>
);
