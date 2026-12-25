import { cn } from '@/lib/utils';

type FormSectionProps = {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

const FormSection = ({
  title,
  description,
  children,
  className,
}: FormSectionProps) => (
  <section
    className={cn(
      'grid gap-4 py-8 first:pt-0 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8',
      className
    )}
  >
    <div className="flex flex-col gap-1">
      <h2 className="font-semibold">{title}</h2>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
    </div>
    <div className="flex min-w-0 flex-col gap-4">{children}</div>
  </section>
);

export default FormSection;
