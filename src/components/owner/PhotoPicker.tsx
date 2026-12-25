import { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { Button } from '@components/ui/button';
import FormAlert from '@components/auth/FormAlert';
import {
  PHOTO_MAX_MB,
  PHOTO_TYPES,
  photoError,
} from '@/schemas/settings.schema';
import { GALLERY_MAX } from '@/schemas/venue.schema';
import { mediaUrl } from '@/lib/media';

type PhotoPickerProps = {
  cover: File | null;
  photos: File[];
  onCoverChange: (file: File | null) => void;
  onPhotosChange: (files: File[]) => void;
  currentCover?: string | null;
  currentPhotos?: string[] | null;
  locked?: boolean;
};

const useObjectUrls = (files: File[]) => {
  const urls = useMemo(
    () => files.map(file => URL.createObjectURL(file)),
    [files]
  );
  useEffect(() => () => urls.forEach(url => URL.revokeObjectURL(url)), [urls]);
  return urls;
};

const Tile = ({
  src,
  label,
  onRemove,
}: {
  src: string;
  label: string;
  onRemove?: () => void;
}) => (
  <li className="relative aspect-[4/3] overflow-hidden bg-muted">
    <img src={src} alt="" className="size-full object-cover" />
    {onRemove && (
      <Button
        type="button"
        size="icon"
        variant="secondary"
        className="absolute right-1 top-1 size-7"
        aria-label={`Remove ${label}`}
        onClick={onRemove}
      >
        <X />
      </Button>
    )}
  </li>
);

const PhotoPicker = ({
  cover,
  photos,
  onCoverChange,
  onPhotosChange,
  currentCover,
  currentPhotos,
  locked,
}: PhotoPickerProps) => {
  const coverInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [coverUrl] = useObjectUrls(
    useMemo(() => (cover ? [cover] : []), [cover])
  );
  const photoUrls = useObjectUrls(photos);

  const accept = (files: File[]) => {
    const problems = files.map(photoError).filter(Boolean);
    setError(problems[0] ?? null);
    return files.filter(file => !photoError(file));
  };

  const addPhotos = (files: File[]) => {
    const fresh = accept(files).filter(
      file => !photos.some(p => p.name === file.name && p.size === file.size)
    );
    const room = GALLERY_MAX - photos.length;
    if (fresh.length > room)
      setError(`Add up to ${GALLERY_MAX} gallery photos.`);
    onPhotosChange([...photos, ...fresh.slice(0, Math.max(room, 0))]);
  };

  const shownCover = coverUrl ?? mediaUrl(currentCover);
  const existing = (currentPhotos ?? [])
    .map(mediaUrl)
    .filter(Boolean) as string[];

  return (
    <div className="flex flex-col gap-6">
      {locked && (
        <p className="border border-dashed p-3 text-sm text-muted-foreground">
          Changing photos of an existing venue isn't available yet. The current
          photos stay as they are.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Cover photo</p>
        <p className="text-xs text-muted-foreground">
          Shown on venue cards and at the top of the venue page.
        </p>
        {shownCover ? (
          <ul className="grid max-w-sm">
            <Tile
              src={shownCover}
              label="cover photo"
              onRemove={
                !locked && cover ? () => onCoverChange(null) : undefined
              }
            />
          </ul>
        ) : null}
        {!locked && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => coverInput.current?.click()}
          >
            <ImagePlus />
            {shownCover ? 'Replace cover photo' : 'Add cover photo'}
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Gallery</p>
        <p className="text-xs text-muted-foreground">
          Up to {GALLERY_MAX} photos. JPG, PNG, GIF or WebP, up to{' '}
          {PHOTO_MAX_MB} MB each.
        </p>
        {(existing.length > 0 || photoUrls.length > 0) && (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {existing.map((src, i) => (
              <Tile key={src} src={src} label={`photo ${i + 1}`} />
            ))}
            {photoUrls.map((src, i) => (
              <Tile
                key={src}
                src={src}
                label={photos[i]?.name ?? `photo ${i + 1}`}
                onRemove={() =>
                  onPhotosChange(photos.filter((_, index) => index !== i))
                }
              />
            ))}
          </ul>
        )}
        {!locked && photos.length < GALLERY_MAX && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => galleryInput.current?.click()}
          >
            <ImagePlus />
            Add photos
          </Button>
        )}
      </div>

      <FormAlert message={error} />

      <input
        ref={coverInput}
        type="file"
        accept={PHOTO_TYPES.join(',')}
        hidden
        tabIndex={-1}
        aria-hidden="true"
        onChange={event => {
          const [file] = accept(Array.from(event.target.files ?? []));
          if (file) onCoverChange(file);
          event.target.value = '';
        }}
      />
      <input
        ref={galleryInput}
        type="file"
        accept={PHOTO_TYPES.join(',')}
        multiple
        hidden
        tabIndex={-1}
        aria-hidden="true"
        onChange={event => {
          addPhotos(Array.from(event.target.files ?? []));
          event.target.value = '';
        }}
      />
    </div>
  );
};

export default PhotoPicker;
