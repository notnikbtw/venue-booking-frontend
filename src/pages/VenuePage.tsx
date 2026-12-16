import LayoutPage from '@/layoutPage';
import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@components/ui/button';
import { Spinner } from '@components/ui/spinner';
import { getEstablishmentById } from '@/api/establishment/establishment.actions';
import { useAppSelector, useAppDispatch } from '@api/hooks';
import AppDialogComponent from '@components/common/alert/ConfirmDialog';
import DialogComponent from '@components/common/dialog/DialogComponent';
import { ArrowLeft, Clock, Star } from 'lucide-react';
import { Badge } from '@components/ui/badge';
import { Separator } from '@components/ui/separator';
import { CarouselComponent } from '@components/common/CarouselComponent';
import CommentForm from '@components/common/comment/CommentForm';
import CommentComponent from '@components/common/comment/CommentComponent';
import { addError } from '@/api/error/error.slice';
import { convertError } from '@hooks/logger/errorConverter';
import BookingOrderForm from '@components/common/BookingOrderForm';
import { numToStars } from '@hooks/useNumToStars';
import { useBookingFormSubmit } from '@hooks/useBookingForm';
import FavoriteButton from '@components/common/FavoriteButton';
import { getSchedulesByEstablishment } from '@/api/schedule/schedule.actions';
import { getEstablishmentStatus } from '@hooks/useSchedule';
import EstablishmentAddress from '@components/common/EstablishmentAdress';
import venuePlaceholder from '@/assets/venue-placeholder.svg';
import PageTitle from '@components/common/PageTitle';

const EstablishmentPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { bookingFormRef, submitBookingForm } = useBookingFormSubmit();

  const { loading, selectedEstablishment, error } = useAppSelector(
    state => state.establishment
  );
  const { user } = useAppSelector(state => state.users);
  const { schedule } = useAppSelector(state => state.schedule);

  const userRole = user?.role || 'GUEST';
  const establishment = selectedEstablishment;

  const isModerator = !!user && !!establishment?.moderators?.includes(user.id);
  const isOwner = !!user && establishment?.ownerId === user.id;
  const rating = Number(establishment?.rating) || 0;

  useEffect(() => {
    if (id) {
      dispatch(getEstablishmentById(Number(id)));
    }
  }, [id, dispatch]);

  const handleLogin = () => {
    navigate('/login');
  };

  useEffect(() => {
    if (selectedEstablishment) {
      if (!schedule[selectedEstablishment.id]) {
        dispatch(getSchedulesByEstablishment(selectedEstablishment.id));
      }
    }
  }, [selectedEstablishment, schedule, dispatch]);

  const status = useMemo(() => {
    if (!selectedEstablishment) return { open: false };
    return getEstablishmentStatus(schedule[selectedEstablishment?.id] || []);
  }, [schedule, selectedEstablishment]);

  useEffect(() => {
    if (error) {
      dispatch(addError(convertError(error)));
    }
  }, [error, dispatch]);

  if (loading) {
    return (
      <LayoutPage>
        <PageTitle title="Loading venue" />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Spinner />
        </div>
      </LayoutPage>
    );
  }

  if (error || !establishment) {
    return (
      <LayoutPage>
        <PageTitle title="Venue not found" />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-lg">Establishment not found</p>
          <Button onClick={() => navigate('/explore')}>
            Back to Establishments
          </Button>
        </div>
      </LayoutPage>
    );
  }

  return (
    <LayoutPage>
      <PageTitle title={establishment.name} />
      <div className="space-y-block">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(-1)}
          className="gap-2 flex items-center"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="w-full h-100 sm:h-125 lg:h-150">
            <CarouselComponent
              images={
                establishment.photos?.length
                  ? establishment.photos
                  : [establishment.coverPhoto || venuePlaceholder]
              }
            />
          </div>
          <div className="space-y-6">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-0 mb-4">
                <div className="grid">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white-900">
                    {establishment.name}
                  </h1>
                  <div className="flex gap-1 p-1">
                    {establishment.type && (
                      <Badge variant="secondary">
                        {establishment.type.name}
                      </Badge>
                    )}
                    {isModerator && (
                      <Badge variant="destructive">Moderator</Badge>
                    )}

                    {isOwner && <Badge variant="destructive">Owner</Badge>}
                  </div>
                </div>
                <FavoriteButton
                  role={userRole}
                  establishmentId={establishment.id}
                  isFavorite={establishment.isFavorite || false}
                  className=""
                />
              </div>
              <p className="text-white-700 leading-relaxed">
                {establishment.description}
              </p>
            </div>
            <Separator />
            <div className="space-y-4">
              <EstablishmentAddress
                address={establishment.address}
                locationDetails={establishment.locationDetails}
              />
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 shrink-0 mt-1" />
                <p className="font-medium text-white-900">
                  {status.open ? 'Open' : 'Closed'}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {rating > 0 ? (
                  <>
                    {numToStars(Math.round(rating)).map((_, i) => (
                      <Star
                        key={i}
                        className="w-5 h-5 text-yellow-300 fill-amber-300"
                      />
                    ))}
                    <span className="ml-1">{rating.toFixed(1)}</span>
                  </>
                ) : (
                  <p className="text-gray-500">No ratings yet</p>
                )}
              </div>
            </div>
            {establishment.features.length > 0 && (
              <>
                <Separator />
                <div>
                  <h2 className="font-semibold mb-3">Features</h2>
                  <div className="flex flex-wrap gap-2">
                    {establishment.features.map(feature => {
                      const Icon = feature.icon;
                      return (
                        <Badge
                          key={feature.id}
                          variant="secondary"
                          className="flex items-center gap-2 py-2 px-3"
                        >
                          <Icon size={16} />
                          <span>{feature.title}</span>
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
            <div className="pt-4">
              {userRole === 'GUEST' ? (
                <AppDialogComponent
                  triggerText="Book Now"
                  title="Login Required"
                  description="You need to be logged in to make a reservation. Please log in or create an account to continue."
                  actionText="Go to Login"
                  onAction={handleLogin}
                  triggerClassName="w-full"
                />
              ) : (
                <DialogComponent
                  triggerText="Book Now"
                  headerTitle="Let's reserve this"
                  headerDescription="Fill in the details below to create a new booking order."
                  submitText="Create Booking"
                  onSubmit={submitBookingForm}
                  cancelText="Cancel"
                  triggerClassName="w-full"
                >
                  <BookingOrderForm
                    establishmentId={Number(id)}
                    ref={bookingFormRef}
                  />
                </DialogComponent>
              )}
            </div>
          </div>
        </div>
        <CommentForm establishmentId={Number(id)} role={userRole} />
        <CommentComponent
          establishmentId={establishment.id}
          user={user}
          role={userRole}
          establishment={establishment}
        />
      </div>
    </LayoutPage>
  );
};

export default EstablishmentPage;
