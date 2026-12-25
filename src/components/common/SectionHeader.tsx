type SectionHeaderProps = {
  title: string;
  as?: 'h1' | 'h2';
};

export const SectionHeader = ({
  title,
  as: Heading = 'h2',
}: SectionHeaderProps) => {
  return (
    <Heading className="text-3xl md:text-4xl font-bold leading-tight">
      {title}
    </Heading>
  );
};
