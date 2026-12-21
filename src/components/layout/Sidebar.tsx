import { Link, useLocation } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '@components/ui/sidebar';
import { Button } from '@components/ui/button';
import Logo from '@components/common/Logo';
import {
  GUEST_NAV,
  MAIN_NAV,
  ROLE_NAV,
  SECONDARY_NAV,
} from '@fixtures/navigation.fixture';
import { findActivePath } from '@/lib/navigation';
import { useReturnState } from '@hooks/useSignInRedirect';
import type { Role } from '@/types/common';
import type { NavItem } from '@/types/navigation';

type NavGroupProps = {
  items: NavItem[];
  activePath: string | null;
  label?: string;
  className?: string;
};

const NavGroup = ({ items, activePath, label, className }: NavGroupProps) => {
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <SidebarGroup className={className}>
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map(item => {
            const isActive = item.path === activePath;
            return (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={item.title}
                >
                  <Link
                    to={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => isMobile && setOpenMobile(false)}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};

type AppSidebarProps = {
  role: Role;
};

/**
 * Signed in: a sidebar on every screen size (collapses to icons on desktop).
 * Guests: only the mobile menu; on desktop their links are in the header.
 */
export function AppSidebar({ role }: AppSidebarProps) {
  const { isMobile, setOpenMobile } = useSidebar();
  const { pathname, search } = useLocation();
  const isGuest = role === 'GUEST';
  const returnState = useReturnState();

  if (isGuest && !isMobile) return null;

  const roleSection = ROLE_NAV[role];
  const allItems = isGuest
    ? GUEST_NAV
    : [...MAIN_NAV, ...(roleSection?.items ?? []), ...SECONDARY_NAV];
  const activePath = findActivePath(allItems, pathname, search);

  return (
    <Sidebar side="left" collapsible="icon">
      <SidebarHeader className="min-h-16 flex-row items-center justify-between gap-2 border-b border-sidebar-border group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:justify-center">
        <Logo nameClassName="group-data-[collapsible=icon]:hidden" />
        {!isMobile && <SidebarTrigger aria-label="Collapse sidebar" />}
      </SidebarHeader>

      <SidebarContent>
        {isGuest ? (
          <NavGroup items={GUEST_NAV} activePath={activePath} />
        ) : (
          <>
            <NavGroup items={MAIN_NAV} activePath={activePath} />
            {roleSection && (
              <NavGroup
                label={roleSection.label}
                items={roleSection.items}
                activePath={activePath}
              />
            )}
            <NavGroup
              items={SECONDARY_NAV}
              activePath={activePath}
              className="mt-auto"
            />
          </>
        )}
      </SidebarContent>

      {isGuest && (
        <SidebarFooter className="gap-2 p-4">
          <Button asChild onClick={() => setOpenMobile(false)}>
            <Link to="/register" state={returnState}>
              <UserPlus />
              Create account
            </Link>
          </Button>
          <Button
            asChild
            variant="secondary"
            onClick={() => setOpenMobile(false)}
          >
            <Link to="/login" state={returnState}>
              <LogIn />
              Sign in
            </Link>
          </Button>
        </SidebarFooter>
      )}

      <SidebarRail />
    </Sidebar>
  );
}

export default AppSidebar;
