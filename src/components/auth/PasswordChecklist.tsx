import { Check, Circle, X } from 'lucide-react';
import { PASSWORD_RULES } from '@/schemas/fields.schema';
import { cn } from '@/lib/utils';

type PasswordChecklistProps = {
  id: string;
  password: string;
  /** After a failed check, unmet rules turn red */
  showUnmet: boolean;
};

const PasswordChecklist = ({
  id,
  password,
  showUnmet,
}: PasswordChecklistProps) => (
  <ul id={id} className="grid gap-1 text-sm" aria-label="Password must have">
    {PASSWORD_RULES.map(rule => {
      const met = rule.test(password);
      const Icon = met ? Check : showUnmet ? X : Circle;
      return (
        <li
          key={rule.label}
          className={cn(
            'flex items-center gap-2 text-muted-foreground',
            met && 'text-success',
            !met && showUnmet && 'text-destructive'
          )}
        >
          <Icon
            className={cn(
              'size-3.5 shrink-0',
              !met && !showUnmet && 'size-2.5 mx-0.5'
            )}
            aria-hidden="true"
          />
          {rule.label}
          <span className="sr-only">{met ? ' (done)' : ' (missing)'}</span>
        </li>
      );
    })}
  </ul>
);

export default PasswordChecklist;
