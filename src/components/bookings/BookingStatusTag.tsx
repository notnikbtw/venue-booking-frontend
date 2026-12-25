import { cn } from '@/lib/utils';
import type { BookingType } from '@/types/booking';

const STATUS: Record<
  BookingType['status'],
  { label: string; className: string }
> = {
  PENDING: { label: 'Requested', className: 'border-primary/50 text-primary' },
  CONFIRMED: {
    label: 'Confirmed',
    className: 'border-success/50 text-success',
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'border-border text-muted-foreground',
  },
};

const BookingStatusTag = ({ status }: { status: BookingType['status'] }) => (
  <span
    className={cn(
      'shrink-0 border px-2 py-0.5 text-xs font-medium',
      STATUS[status].className
    )}
  >
    {STATUS[status].label}
  </span>
);

export default BookingStatusTag;
