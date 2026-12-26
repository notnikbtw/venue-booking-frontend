import { Spinner } from '@components/ui/spinner';

const PageLoading = () => (
  <div className="bg-background text-foreground flex min-h-screen items-center justify-center">
    <Spinner className="size-8 text-primary" />
  </div>
);

export default PageLoading;
