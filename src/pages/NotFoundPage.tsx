import { Link } from 'react-router-dom';
import { Button } from '@components/ui/button';
import LayoutPage from '@/layoutPage';
import PageTitle from '@components/common/PageTitle';

const NotFoundPage = () => {
  return (
    <LayoutPage>
      <PageTitle title="Page not found" />
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-stack text-center">
        <p
          aria-hidden="true"
          className="text-[clamp(6rem,20vw,12rem)] font-bold leading-none tracking-tight text-rp-muted select-none"
        >
          404
        </p>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Page not found
        </h1>
        <p className="max-w-md text-muted-foreground">
          The link may be broken, or the page may have moved. Try finding the
          venue you were after instead.
        </p>
        <Button size="lg" asChild>
          <Link to="/explore">Find a venue</Link>
        </Button>
        <Link
          to="/"
          className="text-sm font-medium underline-offset-4 hover:text-primary hover:underline"
        >
          Go to the home page
        </Link>
      </div>
    </LayoutPage>
  );
};

export default NotFoundPage;
