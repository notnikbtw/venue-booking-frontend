import { Link } from 'react-router-dom';
import { SITE } from '@/config/site';
import { cn } from '@/lib/utils';

export const LogoMark = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 32 32"
    aria-hidden="true"
    className={cn('size-8 shrink-0', className)}
  >
    <rect width="32" height="32" fill="var(--primary)" />
    <clipPath id="logo-mark-clip">
      <rect width="32" height="25" />
    </clipPath>
    <path
      clipPath="url(#logo-mark-clip)"
      d="M10.5 25V7.5h6.75a4.75 4.75 0 0 1 0 9.5H10.5M16.25 17l6 8.75"
      fill="none"
      stroke="var(--primary-foreground)"
      strokeWidth="3.5"
    />
  </svg>
);

type LogoProps = {
  className?: string;
  nameClassName?: string;
};

const Logo = ({ className, nameClassName }: LogoProps) => (
  <Link
    to="/"
    className={cn(
      'flex items-center gap-2 shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring',
      className
    )}
  >
    <LogoMark className="p-1" />
    <span
      className={cn('text-lg font-extrabold tracking-tight', nameClassName)}
    >
      {SITE.name}
    </span>
    <span className="sr-only">, home page</span>
  </Link>
);

export default Logo;
