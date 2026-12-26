import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Settings } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@components/ui/avatar';
import { useAppDispatch } from '@api/hooks';
import { logout } from '@api/auth/auth.actions';

type UserDropdownMenuProps = {
  avatar?: string;
  username?: string;
  email?: string;
};

const UserAvatar = ({
  avatar,
  username,
}: Pick<UserDropdownMenuProps, 'avatar' | 'username'>) => (
  <Avatar className="size-9">
    {avatar && <AvatarImage src={avatar} alt="" />}
    <AvatarFallback>{username?.[0]?.toUpperCase() ?? '?'}</AvatarFallback>
  </Avatar>
);

const UserDropdownMenu = ({
  avatar,
  username,
  email,
}: UserDropdownMenuProps) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Account menu"
      >
        <UserAvatar avatar={avatar} username={username} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-56" align="end" sideOffset={8}>
        <DropdownMenuLabel className="flex items-center gap-2 font-normal">
          <UserAvatar avatar={avatar} username={username} />
          <div className="grid min-w-0 text-sm leading-tight">
            <span className="truncate font-semibold">{username}</span>
            <span className="truncate text-xs text-muted-foreground">
              {email}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <Settings />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={handleLogout}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserDropdownMenu;
