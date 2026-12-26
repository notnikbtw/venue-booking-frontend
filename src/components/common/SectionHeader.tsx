import { cn } from '@/lib/utils';

type SectionHeaderProps = {
  title: string;
  as?: 'h1' | 'h2';
  className?: string;
};

export const SectionHeader = ({
  title,
  as: Heading = 'h2',
  className,
}: SectionHeaderProps) => {
  return (
    <Heading
      className={cn(
        'text-3xl md:text-4xl font-bold leading-tight tracking-tight',
        className
      )}
    >
      {title}
    </Heading>
  );
};
