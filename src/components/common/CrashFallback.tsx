import { RotateCcw } from 'lucide-react';
import { Button } from '@components/ui/button';
import { isErrorReportingEnabled } from '@/lib/sentry';

const CrashFallback = () => (
  <div className="bg-(--primary-background) text-(--primary-text) flex min-h-screen items-center justify-center px-4">
    <div className="max-w-md space-y-6 text-center">
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="text-gray-400">
        {isErrorReportingEnabled
          ? 'An unexpected error occurred and has been reported.'
          : 'An unexpected error occurred.'}
      </p>
      <Button
        size="lg"
        variant="secondary"
        className="gap-2"
        onClick={() => window.location.reload()}
      >
        <RotateCcw className="h-4 w-4" />
        Reload page
      </Button>
    </div>
  </div>
);

export default CrashFallback;
