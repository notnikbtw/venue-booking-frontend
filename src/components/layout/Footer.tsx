import { Link } from 'react-router-dom';
import Logo from '@components/common/Logo';
import { FOOTER_NAV } from '@fixtures/navigation.fixture';
import { SITE } from '@/config/site';

const Footer = () => (
  <footer className="border-t">
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-gutter py-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
      <Logo />
      <nav aria-label="Footer">
        <ul className="flex flex-col gap-3 md:flex-row md:gap-6">
          {FOOTER_NAV.map(link => (
            <li key={link.path}>
              <Link
                to={link.path}
                className="transition-colors hover:text-foreground"
              >
                {link.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p>
        © {new Date().getFullYear()} {SITE.name}
      </p>
    </div>
  </footer>
);

export default Footer;
