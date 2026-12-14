import { Spinner } from '@components/ui/spinner';

/** Shown while a lazily loaded page's code is downloading. */
const PageLoading = () => (
  <div className="bg-(--primary-background) text-(--primary-text) flex min-h-screen items-center justify-center">
    <Spinner className="size-8 text-(--fourth-color)" />
  </div>
);

export default PageLoading;
