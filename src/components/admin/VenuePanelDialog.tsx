import { useState, type ReactNode } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@components/ui/dialog';

type VenuePanelDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
};

const VenuePanelDialog = ({
  open,
  onOpenChange,
  title,
  children,
}: VenuePanelDialogProps) => {
  const [shown, setShown] = useState({ title, children });
  if (open && (shown.title !== title || shown.children !== children))
    setShown({ title, children });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{shown.title}</DialogTitle>
        </DialogHeader>
        {shown.children}
      </DialogContent>
    </Dialog>
  );
};

export default VenuePanelDialog;
