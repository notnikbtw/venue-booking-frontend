import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@components/ui/badge';
import { Star, Clock, MessageCircle } from 'lucide-react';
import type {
  BookingOrderFormRef,
  EstablishmentType,
} from '@/types/establishment';
import type { Role } from '@/types/common';
import DialogComponent from '@components/common/dialog/DialogComponent';
import { Skeleton } from '@components/ui/skeleton';
import BookingOrderForm from '@components/common/BookingOrderForm';
import FavoriteButton from '@components/common/FavoriteButton';
import type { ScheduleType } from '@/types/schedule';
import { getEstablishmentStatus } from '@hooks/useSchedule';
import { useMemo } from 'react';
import EstablishmentAddress from '@components/common/EstablishmentAdress';
import AppDialogComponent from '@components/common/alert/ConfirmDialog';
import venuePlaceholder from '@/assets/venue-placeholder.svg';

type EstablishmentCardProps = {
  establishment: EstablishmentType;
  role: Role;
  onLogin?: () => void;
  handleAction?: () => Promise<boolean>;
  bookingFormRef?: React.Ref<BookingOrderFormRef>;
  schedules?: ScheduleType[];
};

const EstablishmentCard = ({
  establishment,
  role,
  onLogin,
  handleAction,
  bookingFormRef,
  schedules,
}: EstablishmentCardProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleLogin = () => {
    if (onLogin) {
      onLogin();
    } else {
      window.location.href = '/login';
    }
  };

  const status = useMemo(() => {
    return getEstablishmentStatus(schedules || []);
  }, [schedules]);

  return (
    <div className="flex rounded-lg overflow-hidden bg-card text-card-foreground flex-col h-full">
      <div className="relative w-full h-48 overflow-hidden bg-muted group">
        {!imageLoaded && (
          <Skeleton className="absolute inset-0 w-full h-full" />
        )}
        <Link to={`/establishment/${establishment.id}`}>
          <img
            src={establishment.coverPhoto || venuePlaceholder}
            alt={establishment.name}
            className="w-full h-full object-cover transition-transform"
            onLoad={() => setImageLoaded(true)}
          />
        </Link>
        <FavoriteButton
          role={role}
          establishmentId={establishment.id}
          isFavorite={establishment.isFavorite || false}
          className={`absolute top-3 right-3 p-2 rounded-full bg-background/80 hover:bg-background shadow-md transition-all duration-200 hover:scale-105`}
        />
      </div>

      <div className="p-4 flex flex-col flex-1">
        <Link
          to={`/establishment/${establishment.id}`}
          className="grid gap-3 flex-1"
        >
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-lg font-semibold line-clamp-2 leading-tight">
              {establishment.name}
            </h2>
          </div>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <EstablishmentAddress
              address={establishment.address}
              locationDetails={establishment.locationDetails}
            />
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4 shrink-0" />
              <p className="font-medium">{status.open ? 'Open' : 'Closed'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              className="flex items-center gap-1 text-xs"
              variant={'default'}
            >
              {establishment.type?.name ?? 'Unknown Type'}
            </Badge>
          </div>
        </Link>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
          <div className="flex gap-1">
            <div className="flex items-center gap-0.5">
              <span className="text-muted-foreground">
                {Number(establishment.rating).toFixed(1)}
              </span>
              <Star size={16} className="fill-primary text-primary" />
            </div>
            <div className="flex items-center gap-0.5">
              <span className="text-muted-foreground">
                {establishment.commentsCount}
              </span>
              <MessageCircle size={16} className="text-muted-foreground" />
            </div>
          </div>

          {role === 'GUEST' ? (
            <AppDialogComponent
              triggerText="Book Now"
              title="Login Required"
              description="You need to be logged in to make a reservation. Please log in or create an account to continue."
              actionText="Go to Login"
              onAction={handleLogin}
            />
          ) : (
            <DialogComponent
              triggerText="Book Now"
              headerTitle="Let's reserve this"
              headerDescription="Fill in the details below to create a new booking order."
              submitText="Create Booking"
              onSubmit={handleAction}
              cancelText="Cancel"
              triggerClassName="w-32"
            >
              <BookingOrderForm
                establishmentId={establishment.id}
                ref={bookingFormRef}
              />
            </DialogComponent>
          )}
        </div>
      </div>
    </div>
  );
};

export default EstablishmentCard;
