import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { LazyMotion } from 'motion/react';
import { ThemeProvider } from 'next-themes';
import { store } from '@api/store.ts';
import '@/index.css';
import { initErrorReporting } from '@/lib/sentry';
import AppRoutes from '@/AppRoutes';
import CrashFallback from '@components/common/CrashFallback';
import ErrorBoundary from '@components/common/ErrorBoundary';
import ScrollToTop from '@components/common/ScrollToTop';

initErrorReporting();

const loadMotionFeatures = () =>
  import('@/lib/motion-features').then(module => module.default);

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary fallback={<CrashFallback />}>
    <ThemeProvider
      attribute="class"
      storageKey="theme"
      disableTransitionOnChange
    >
      <Provider store={store}>
        <LazyMotion features={loadMotionFeatures} strict>
          <BrowserRouter>
            <ScrollToTop />
            <AppRoutes />
          </BrowserRouter>
        </LazyMotion>
      </Provider>
    </ThemeProvider>
  </ErrorBoundary>
);
