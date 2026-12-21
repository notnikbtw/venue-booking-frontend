import type React from 'react';
import { Link } from 'react-router-dom';
import LayoutPage from '@/layoutPage';
import PageTitle from '@components/common/PageTitle';
import { useReturnState } from '@hooks/useSignInRedirect';

type AuthLayoutProps = {
  title: string;
  intro: string;
  switchText: string;
  switchLink: { to: string; label: string };
  children: React.ReactNode;
};

const AuthLayout = ({
  title,
  intro,
  switchText,
  switchLink,
  children,
}: AuthLayoutProps) => {
  const returnState = useReturnState();

  return (
    <LayoutPage>
      <PageTitle title={title} />
      <div className="mx-auto w-full max-w-sm py-8 md:py-16">
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted-foreground">{intro}</p>
        <div className="mt-8">{children}</div>
        <p className="mt-6 text-sm text-muted-foreground">
          {switchText}{' '}
          <Link
            to={switchLink.to}
            state={returnState}
            className="font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            {switchLink.label}
          </Link>
        </p>
      </div>
    </LayoutPage>
  );
};

export default AuthLayout;
