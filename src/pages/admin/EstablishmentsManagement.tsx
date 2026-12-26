import LayoutPage from '@/layoutPage';
import { useEffect, useState } from 'react';
import {
  updateEstablishment,
  createEstablishment,
} from '@/api/establishment/establishment.actions';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@components/ui/card';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@components/ui/input-group';
import { Search } from 'lucide-react';
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@components/ui/dropdown-menu';
import { addError } from '@/api/error/error.slice';
import { convertError } from '@hooks/logger/errorConverter';
import { getBookingsByEstablishment } from '@/api/booking/booking.actions';
import EditEstablishmentDialog from '@/components/common/dialog/EditEstablishment';
import EstablishmentBookingsDialog from '@/components/common/dialog/EstablishmentBookings';
import EstablishmentColumns from '@components/tableColumns/establishmentColumns';
import DataTable from '@components/common/DataTable';
import type {
  EstablishmentType,
  UpdateEstablishmentType,
} from '@/types/establishment';
import { useEstablishments } from '@hooks/useEstablishments';
import CreateEstablishmentDialog from '@/components/common/dialog/CreateEstablishment';
import DeleteVenueDialog from '@components/owner/DeleteVenueDialog';
import { getAllEstablishmentTypes } from '@/api/establishmentType/establishmentType.actions';
import ModeratorManagement from '@components/common/dialog/ModeratorsManager';
import {
  getEstablishmentModerators,
  addEstablishmentModerator,
  removeEstablishmentModerator,
} from '@/api/moderator/moderator.actions';
import PageTitle from '@components/common/PageTitle';

const AdminEstablishmentsPage = () => {
  const dispatch = useAppDispatch();
  const {
    establishments,
    loading,
    error,
    meta,
    search,
    handlePageChange,
    handleSearchChange,
  } = useEstablishments();

  const [deleting, setDeleting] = useState<EstablishmentType | null>(null);

  const { bookings, loading: bookingsLoading } = useAppSelector(
    state => state.booking
  );

  const { establishmentType } = useAppSelector(
    state => state.establishmentType
  );

  const { moderators, moderatorsLoading } = useAppSelector(
    state => state.moderotors
  );

  useEffect(() => {
    if (!establishmentType.length) {
      dispatch(getAllEstablishmentTypes());
    }
  });

  useEffect(() => {
    if (error) {
      dispatch(addError(convertError(error)));
    }
  }, [error, dispatch]);

  const handleUpdateEstablishment = (
    establishmentId: number,
    updateData: UpdateEstablishmentType
  ) => {
    dispatch(
      updateEstablishment({
        id: establishmentId,
        data: {
          name: updateData.name,
          description: updateData.description,
          totalSeats: updateData.totalSeats,
          typeId: updateData.typeId,
          city: updateData?.city,
          street: updateData?.street,
          building: updateData?.building,
          zipCode: updateData?.zipCode,
          coverPhoto: updateData.coverPhoto,
          photos: updateData.photos,
        },
      })
    );
  };

  const handleViewBookings = (establishmentId: number) => {
    dispatch(getBookingsByEstablishment(establishmentId));
  };

  const handleViewModerators = (establishmentId: number) => {
    dispatch(getEstablishmentModerators(establishmentId));
  };

  const userRowActions = (establishment: EstablishmentType) => (
    <>
      <EditEstablishmentDialog
        establishment={establishment}
        establishmentTypes={establishmentType}
        onUpdate={handleUpdateEstablishment}
      />
      <EstablishmentBookingsDialog
        establishmentId={establishment.id}
        establishmentName={establishment.name}
        bookings={bookings}
        loading={bookingsLoading}
        onOpen={() => handleViewBookings(establishment.id)}
      />
      <ModeratorManagement
        establishment={establishment}
        moderators={moderators}
        loading={moderatorsLoading}
        onOpen={() => handleViewModerators(establishment.id)}
        onAddModerator={userId =>
          dispatch(
            addEstablishmentModerator({
              establishmentId: establishment.id,
              userId,
            })
          )
        }
        onRemoveModerator={userId =>
          dispatch(
            removeEstablishmentModerator({
              establishmentId: establishment.id,
              userId,
            })
          )
        }
      />
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant="destructive"
        onSelect={() => setDeleting(establishment)}
      >
        Delete Establishment
      </DropdownMenuItem>
    </>
  );

  return (
    <LayoutPage>
      <PageTitle title="Venues" />
      <div className="space-y-block">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Establishments Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage and monitor all establishments on the platform
            </p>
          </div>
        </div>
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Establishments</CardTitle>
            <CardDescription>Search and filter establishments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <InputGroup>
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                  <InputGroupInput
                    placeholder="Search by name or id..."
                    value={search}
                    onChange={handleSearchChange}
                    className="pl-10"
                  />
                  <InputGroupAddon align="inline-end">
                    {establishments.length}
                  </InputGroupAddon>
                </InputGroup>
              </div>
              <CreateEstablishmentDialog
                establishmentTypes={establishmentType}
                onCreated={async data =>
                  createEstablishment.fulfilled.match(
                    await dispatch(createEstablishment(data))
                  )
                }
              />
            </div>
            <DataTable
              data={establishments}
              columns={EstablishmentColumns}
              emptyMessage="No establishments found"
              loading={loading}
              rowActions={userRowActions}
              pagination={{
                page: meta?.page ?? 1,
                hasNextPage: meta?.hasNextPage ?? false,
                hasPreviousPage: meta?.hasPreviousPage ?? false,
                pageCount: meta?.pageCount ?? 0,
                onPageChange: handlePageChange,
              }}
            />
          </CardContent>
        </Card>
      </div>
      <DeleteVenueDialog
        venue={deleting}
        onOpenChange={open => !open && setDeleting(null)}
        onDeleted={() => setDeleting(null)}
      />
    </LayoutPage>
  );
};

export default AdminEstablishmentsPage;
