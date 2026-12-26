import { Link, useLocation } from 'react-router-dom';
import { SidebarTrigger } from '@components/ui/sidebar';
import { Button } from '@components/ui/button';
import Logo from '@components/common/Logo';
import RoleBadge from '@components/common/RoleBadge';
import UserDropdownMenu from '@components/common/UserDropdownMenu';
import ThemeToggle from '@components/common/ThemeToggle';
import { GUEST_NAV } from '@fixtures/navigation.fixture';
import { findActivePath } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { useReturnState } from '@hooks/useSignInRedirect';
import type { Role } from '@/types/common';

type HeaderProps = {
  username: string;
  role: Role;
  avatar?: string;
  email: string;
};

const Header = ({ username, role, avatar, email }: HeaderProps) => {
  const { pathname, search } = useLocation();
  const isGuest = role === 'GUEST';
  const activePath = findActivePath(GUEST_NAV, pathname, search);
  const returnState = useReturnState();

  return (
    <header className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-4 border-b bg-background px-gutter">
      <div className="flex items-center gap-3">
        {/* Signed in: the sidebar has its own toggle on desktop. */}
        <SidebarTrigger
          className="md:hidden"
          aria-label="Open navigation menu"
        />
        {/* Signed in on desktop, the logo sits at the top of the sidebar. */}
        <Logo className={cn(!isGuest && 'md:hidden')} />

        {isGuest && (
          <nav aria-label="Main" className="ml-6 hidden md:block">
            <ul className="flex items-center gap-1">
              {GUEST_NAV.map(item => {
                const isActive = item.path === activePath;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground',
                        isActive && 'text-foreground'
                      )}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        {isGuest ? (
          <div className="hidden items-center gap-2 md:flex">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/login" state={returnState}>
                Sign in
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/register" state={returnState}>
                Create account
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <RoleBadge role={role} />
            <UserDropdownMenu
              avatar={avatar}
              username={username}
              email={email}
            />
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
