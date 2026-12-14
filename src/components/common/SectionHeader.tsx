import { SectionLabel } from '@components/common/SectionLabel';

type SectionHeaderProps = {
  label: string;
  title: string;
  highlight: string;
  as?: 'h1' | 'h2';
};

export const SectionHeader = ({
  label,
  title,
  highlight,
  as: Heading = 'h2',
}: SectionHeaderProps) => {
  return (
    <>
      <SectionLabel text={label} />
      <Heading className="text-3xl md:text-4xl font-bold leading-tight">
        {title}{' '}
        <span className="italic text-(--fourth-color)">{highlight}</span>
      </Heading>
    </>
  );
};
