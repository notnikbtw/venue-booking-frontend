type SectionLabelProps = {
  text: string;
};

export const SectionLabel = ({ text }: SectionLabelProps) => {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="h-px w-8 bg-primary" />
      <span className="text-xs tracking-[0.2em] uppercase text-primary">
        {text}
      </span>
    </div>
  );
};
