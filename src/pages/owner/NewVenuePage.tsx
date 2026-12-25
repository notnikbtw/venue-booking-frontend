import { useNavigate } from 'react-router-dom';
import LayoutPage from '@/layoutPage';
import { getErrorMessage } from '@api/getErrorMessage';
import PageTitle from '@components/common/PageTitle';
import OwnerBackLink from '@components/owner/OwnerBackLink';
import VenueForm from '@components/owner/VenueForm';
import { emptyVenue } from '@/schemas/venue.schema';
import { useVenueEditor, useVenueFormOptions } from '@hooks/useVenueEditor';

const NewVenuePage = () => {
  const navigate = useNavigate();
  const { types, features } = useVenueFormOptions();
  const { createVenue } = useVenueEditor();

  return (
    <LayoutPage>
      <PageTitle title="Add a venue" />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-block">
        <OwnerBackLink />
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Add a venue</h1>
          <p className="text-muted-foreground">
            Guests can find and book it as soon as it's saved.
          </p>
        </div>
        <VenueForm
          defaultValues={emptyVenue()}
          types={types}
          features={features}
          submitLabel="Add venue"
          submittingLabel="Adding venue…"
          onSubmit={async (data, photos) => {
            try {
              const { venue, notice } = await createVenue(data, photos);
              navigate(`/owner/venues/${venue.id}`, {
                replace: true,
                state: { created: true, notice },
              });
            } catch (error) {
              return {
                error: getErrorMessage(error, "The venue couldn't be added."),
              };
            }
          }}
        />
      </div>
    </LayoutPage>
  );
};

export default NewVenuePage;
