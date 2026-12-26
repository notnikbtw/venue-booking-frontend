import { SidebarInset, SidebarProvider } from '@components/ui/sidebar';
import Footer from '@components/layout/Footer';
import Header from '@components/layout/Header';
import React, { useEffect } from 'react';
import AppSidebar from '@components/layout/Sidebar';
import { useAppSelector, useAppDispatch } from '@api/hooks';
import { getCurrentUser } from '@/api/user/user.actions';
import { mediaUrl } from '@/lib/media';
import { addError } from '@/api/error/error.slice';
import { convertError } from '@hooks/logger/errorConverter';
import ErrorComponent from '@components/common/ErrorComponent';
import { Toaster } from 'sonner';
import { useTheme } from 'next-themes';

/** The sidebar saves its expanded/collapsed state in this cookie. */
const isSidebarOpenByDefault = () =>
  !document.cookie.split('; ').includes('sidebar_state=false');

const LayoutPage = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useAppDispatch();
  const { user, error } = useAppSelector(state => state.users);
  const { accessToken } = useAppSelector(state => state.auth);
  const { resolvedTheme: theme } = useTheme();

  useEffect(() => {
    if (!accessToken) return;
    if (user) return;

    dispatch(getCurrentUser());
  }, [accessToken, user, dispatch]);

  useEffect(() => {
    if (error) {
      dispatch(addError(convertError(error)));
    }
  }, [error, dispatch]);

  return (
    <SidebarProvider defaultOpen={isSidebarOpenByDefault()}>
      <AppSidebar role={user?.role || 'GUEST'} />
      <SidebarInset className="min-w-0">
        <div className="bg-background text-foreground flex min-h-screen flex-col">
          <Header
            username={user?.name || 'Guest'}
            role={user?.role || 'GUEST'}
            avatar={mediaUrl(user?.avatarUrl)}
            email={user?.email ?? ''}
          />
          <main className="flex min-w-0 flex-1 flex-col w-full max-w-7xl mx-auto px-gutter py-page">
            <ErrorComponent />
            <Toaster
              position="top-right"
              theme={theme === 'dark' ? 'dark' : 'light'}
              style={
                {
                  '--normal-bg': 'var(--popover)',
                  '--normal-text': 'var(--popover-foreground)',
                  '--normal-border': 'var(--border)',
                  '--border-radius': '0',
                } as React.CSSProperties
              }
            />
            {children}
          </main>
          <Footer />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default LayoutPage;
