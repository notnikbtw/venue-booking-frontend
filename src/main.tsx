import '@/instrument.ts';
import * as Sentry from '@sentry/react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '@api/store.ts';
import '@/index.css';
import AppRoutes from '@/AppRoutes';
import CrashFallback from '@components/common/CrashFallback';
import ScrollToTop from '@components/common/ScrollToTop';

createRoot(document.getElementById('root')!).render(
  <Sentry.ErrorBoundary fallback={<CrashFallback />}>
    <Provider store={store}>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
      </BrowserRouter>
    </Provider>
  </Sentry.ErrorBoundary>
);
