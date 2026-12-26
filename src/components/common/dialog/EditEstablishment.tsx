import type {
  EstablishmentType,
  UpdateEstablishmentType,
  VenueType,
} from '@/types/establishment';
import { useState } from 'react';
import DialogComponent from '@/components/common/dialog/DialogComponent';
import { Label } from '@components/ui/label';
import { Separator } from '@components/ui/separator';
import EstablishmentLocationForm from '@components/common/forms/EstablishmentLocationForm';
import FormFieldGroup from '@components/common/forms/FormFieldGroup';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';

type Props = {
  establishment: EstablishmentType;
  onUpdate: (id: number, data: UpdateEstablishmentType) => Promise<boolean>;
  establishmentTypes: VenueType[];
  onOpenChange: (open: boolean) => void;
};

export const EditEstablishmentDialog = ({
  establishment,
  onUpdate,
  establishmentTypes,
  onOpenChange,
}: Props) => {
  const [data, setData] = useState({
    name: establishment.name,
    description: establishment.description,
    totalSeats: establishment.totalSeats,
    typeId: establishment.type?.id ?? establishmentTypes[0]?.id ?? 1,
    locationDetails: {
      city: establishment.locationDetails?.city,
      street: establishment.locationDetails?.street,
      building: establishment.locationDetails?.building,
      zipCode: establishment.locationDetails?.zipCode,
    },
  });
  const handleSubmit = () =>
    onUpdate(establishment.id, {
      name: data.name,
      description: data.description,
      totalSeats: Number(data.totalSeats),
      typeId: data.typeId,
      city: data.locationDetails.city,
      street: data.locationDetails.street,
      building: data.locationDetails.building,
      zipCode: data.locationDetails.zipCode,
    });

  const handleChange = <K extends keyof typeof data>(
    field: K,
    value: (typeof data)[K]
  ) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleLocationChange = (field: string, value: string) => {
    setData(prev => ({
      ...prev,
      locationDetails: {
        ...prev.locationDetails,
        [field]: value,
      },
    }));
  };

  return (
    <DialogComponent
      open
      onOpenChange={onOpenChange}
      headerTitle={`Edit ${establishment.name}`}
      headerDescription="Edit the details"
      submitText="Save"
      onSubmit={handleSubmit}
      cancelText="Cancel"
    >
      <form className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Basic Info</h3>

          <FormFieldGroup
            label="Name"
            value={data.name}
            onChange={value => handleChange('name', value)}
            placeholder="Enter the name of the establishment"
          />

          <FormFieldGroup
            label="Description"
            value={data.description}
            onChange={value => handleChange('description', value)}
            placeholder="Enter the description of the establishment"
          />

          <FormFieldGroup
            label="Total Seats"
            value={data.totalSeats.toString()}
            onChange={value => handleChange('totalSeats', Number(value) || 0)}
            placeholder="Enter the total number of seats"
          />
        </div>

        <Separator />
        <EstablishmentLocationForm
          city={data.locationDetails?.city ?? ''}
          street={data.locationDetails?.street ?? ''}
          building={data.locationDetails?.building ?? ''}
          zipCode={data.locationDetails?.zipCode ?? ''}
          onChange={handleLocationChange}
        />
        <Separator />
        <div className="space-y-2">
          <Label>Type</Label>
          <Select
            value={String(data.typeId)}
            onValueChange={value =>
              setData(prev => ({ ...prev, typeId: Number(value) }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {establishmentTypes.map(type => (
                <SelectItem key={type.id} value={String(type.id)}>
                  {type.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-muted-foreground">
          Changing photos of an existing venue isn't available yet.
        </p>
      </form>
    </DialogComponent>
  );
};

export default EditEstablishmentDialog;
