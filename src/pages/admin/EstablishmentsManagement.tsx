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
import EditEstablishmentDialog from '@/components/common/dialog/EditEstablishment';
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
import VenuePanelDialog from '@components/admin/VenuePanelDialog';
import VenueBookings from '@components/owner/VenueBookings';
import VenueModerators from '@components/owner/VenueModerators';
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
  const [panel, setPanel] = useState<{
    kind: 'edit' | 'bookings' | 'moderators';
    venue: EstablishmentType;
  } | null>(null);
  const closePanel = (open: boolean) => !open && setPanel(null);

  const { establishmentType } = useAppSelector(
    state => state.establishmentType
  );

  useEffect(() => {
    if (!establishmentType.length) {
      dispatch(getAllEstablishmentTypes());
    }
  }, [dispatch, establishmentType.length]);

  useEffect(() => {
    if (error) {
      dispatch(addError(convertError(error)));
    }
  }, [error, dispatch]);

  const handleUpdateEstablishment = async (
    establishmentId: number,
    updateData: UpdateEstablishmentType
  ) => {
    const result = await dispatch(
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
        },
      })
    );
    const saved = updateEstablishment.fulfilled.match(result);
    if (saved)
      dispatch(
        addError({ title: 'Changes saved', message: '', type: 'success' })
      );
    return saved;
  };

  const userRowActions = (establishment: EstablishmentType) => (
    <>
      <DropdownMenuItem
        onSelect={() => setPanel({ kind: 'edit', venue: establishment })}
      >
        Edit Establishment
      </DropdownMenuItem>
      <DropdownMenuItem
        onSelect={() => setPanel({ kind: 'bookings', venue: establishment })}
      >
        View Bookings
      </DropdownMenuItem>
      <DropdownMenuItem
        onSelect={() => setPanel({ kind: 'moderators', venue: establishment })}
      >
        View moderators
      </DropdownMenuItem>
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
                    {meta?.itemCount ?? establishments.length}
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
      {panel?.kind === 'edit' && (
        <EditEstablishmentDialog
          key={panel.venue.id}
          establishment={panel.venue}
          establishmentTypes={establishmentType}
          onUpdate={handleUpdateEstablishment}
          onOpenChange={closePanel}
        />
      )}
      <VenuePanelDialog
        open={panel?.kind === 'bookings'}
        onOpenChange={closePanel}
        title={`Bookings for ${panel?.venue.name ?? ''}`}
      >
        {panel?.kind === 'bookings' && (
          <VenueBookings venueId={panel.venue.id} />
        )}
      </VenuePanelDialog>
      <VenuePanelDialog
        open={panel?.kind === 'moderators'}
        onOpenChange={closePanel}
        title={`Moderators of ${panel?.venue.name ?? ''}`}
      >
        {panel?.kind === 'moderators' && (
          <VenueModerators venueId={panel.venue.id} admin />
        )}
      </VenuePanelDialog>
      <DeleteVenueDialog
        venue={deleting}
        onOpenChange={open => !open && setDeleting(null)}
        onDeleted={() => setDeleting(null)}
      />
    </LayoutPage>
  );
};

export default AdminEstablishmentsPage;
