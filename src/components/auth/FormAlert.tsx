import type React from 'react';
import { CircleAlert } from 'lucide-react';

type FormAlertProps = {
  message: string | null | undefined;
  action?: React.ReactNode;
};

const FormAlert = ({ message, action }: FormAlertProps) =>
  message ? (
    <div
      role="alert"
      className="flex items-start gap-2 border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-foreground"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
      <p>
        {message} {action}
      </p>
    </div>
  ) : null;

export default FormAlert;
