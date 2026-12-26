import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import { getErrorMessage } from '@api/getErrorMessage';
import {
  addFeatureToEstablishment,
  createEstablishment,
  removeFeatureFromEstablishment,
  updateEstablishment,
} from '@/api/establishment/establishment.actions';
import { getAllEstablishmentTypes } from '@/api/establishmentType/establishmentType.actions';
import { saveOpeningHours } from '@/api/schedule/schedule.actions';
import { featuresService } from '@/api/features/features.service';
import type { VenueFormData } from '@/schemas/venue.schema';
import type { VenuePhotos } from '@components/owner/VenueForm';
import type { EstablishmentType, FeatureType } from '@/types/establishment';
import type { ScheduleType } from '@/types/schedule';

const partsMessage = (parts: string[], lead: string) =>
  parts.length
    ? `${lead}, but the ${parts.join(' and ')} couldn't be saved. Try saving again.`
    : null;

export const useVenueFormOptions = () => {
  const dispatch = useAppDispatch();
  const types = useAppSelector(
    state => state.establishmentType.establishmentType
  );
  const [features, setFeatures] = useState<FeatureType[]>([]);

  useEffect(() => {
    if (!types.length) void dispatch(getAllEstablishmentTypes());
  }, [dispatch, types.length]);

  useEffect(() => {
    featuresService
      .getAll()
      .then(response => setFeatures(response.data))
      .catch(() => setFeatures([]));
  }, []);

  return { types, features };
};

export const useVenueEditor = () => {
  const dispatch = useAppDispatch();

  const syncFeatures = async (
    id: number,
    current: number[],
    next: number[]
  ) => {
    const added = next.filter(featureId => !current.includes(featureId));
    const removed = current.filter(featureId => !next.includes(featureId));
    for (const featureId of added)
      await dispatch(addFeatureToEstablishment({ id, featureId })).unwrap();
    for (const featureId of removed)
      await dispatch(
        removeFeatureFromEstablishment({ id, featureId })
      ).unwrap();
  };

  const createVenue = async (data: VenueFormData, photos: VenuePhotos) => {
    const venue: EstablishmentType = await dispatch(
      createEstablishment({
        name: data.name,
        description: data.description,
        totalSeats: data.totalSeats,
        typeId: Number(data.typeId),
        city: data.city,
        street: data.street,
        building: data.building,
        zipCode: data.zipCode,
        coverPhoto: photos.cover,
        photos: photos.photos,
      })
    ).unwrap();

    const failed: string[] = [];
    await syncFeatures(venue.id, [], data.featureIds).catch(() =>
      failed.push('features')
    );
    await dispatch(
      saveOpeningHours({
        establishmentId: venue.id,
        existing: [],
        hours: data.hours,
      })
    )
      .unwrap()
      .catch(() => failed.push('opening hours'));

    return { venue, notice: partsMessage(failed, 'The venue was created') };
  };

  const updateVenue = async (
    venue: EstablishmentType,
    schedules: ScheduleType[],
    data: VenueFormData
  ) => {
    const location = venue.locationDetails ?? {};
    const addressChanged =
      data.city !== (location.city ?? '') ||
      data.street !== (location.street ?? '') ||
      data.building !== (location.building ?? '') ||
      data.zipCode !== (location.zipCode ?? '');

    try {
      await dispatch(
        updateEstablishment({
          id: venue.id,
          data: {
            name: data.name,
            description: data.description,
            totalSeats: data.totalSeats,
            typeId: Number(data.typeId),
            ...(addressChanged && {
              city: data.city,
              street: data.street,
              building: data.building,
              zipCode: data.zipCode,
            }),
          },
        })
      ).unwrap();
    } catch (error) {
      return {
        error: getErrorMessage(error, "The changes couldn't be saved."),
      };
    }

    const failed: string[] = [];
    await syncFeatures(
      venue.id,
      venue.features?.map(feature => feature.id) ?? [],
      data.featureIds
    ).catch(() => failed.push('features'));
    await dispatch(
      saveOpeningHours({
        establishmentId: venue.id,
        existing: schedules,
        hours: data.hours,
      })
    )
      .unwrap()
      .catch(() => failed.push('opening hours'));

    const notice = partsMessage(failed, 'The details were saved');
    return notice ? { error: notice } : { saved: 'Changes saved' };
  };

  return { createVenue, updateVenue };
};
