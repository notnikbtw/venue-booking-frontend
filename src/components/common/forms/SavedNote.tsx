import { Check } from 'lucide-react';

const SavedNote = ({ text }: { text: string | null }) => (
  <p role="status" className="flex items-center gap-1.5 text-sm text-success">
    {text && (
      <>
        <Check className="size-4" aria-hidden="true" />
        {text}
      </>
    )}
  </p>
);

export default SavedNote;
