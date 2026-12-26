import { useEffect, useState } from 'react';
import { Images } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@components/ui/carousel';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@components/ui/dialog';
import { Button } from '@components/ui/button';
import { cn } from '@/lib/utils';
import { mediaUrl } from '@/lib/media';
import venuePlaceholder from '@/assets/venue-placeholder.svg';

type VenueGalleryProps = {
  name: string;
  coverPhoto: string | null;
  photos: string[] | null;
};

const ARROW =
  'border-0 bg-black/50 text-white hover:bg-black/70 hover:text-white disabled:opacity-0';

const useSlideIndex = (api: CarouselApi | undefined) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!api) return;
    const update = () => setIndex(api.selectedScrollSnap());
    update();
    api.on('select', update);
    api.on('reInit', update);
    return () => {
      api.off('select', update);
      api.off('reInit', update);
    };
  }, [api]);
  return index;
};

const PhotoCarousel = ({
  images,
  name,
  startIndex = 0,
  imageClassName,
  className,
  arrowKeys = false,
}: {
  images: string[];
  name: string;
  startIndex?: number;
  imageClassName: string;
  className?: string;
  arrowKeys?: boolean;
}) => {
  const [api, setApi] = useState<CarouselApi>();
  const index = useSlideIndex(api);

  useEffect(() => {
    if (!api || !arrowKeys) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === 'ArrowLeft') api.scrollPrev();
      if (event.key === 'ArrowRight') api.scrollNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [api, arrowKeys]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ startIndex }}
      className={className}
      aria-label={`Photos of ${name}`}
    >
      <CarouselContent className="ml-0">
        {images.map((src, i) => (
          <CarouselItem
            key={src}
            className="pl-0"
            aria-label={`${i + 1} of ${images.length}`}
          >
            <img
              src={src}
              alt=""
              loading={i === startIndex ? 'eager' : 'lazy'}
              className={imageClassName}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      {images.length > 1 && (
        <>
          <CarouselPrevious className={cn(ARROW, 'left-3')} />
          <CarouselNext className={cn(ARROW, 'right-3')} />
          <p
            aria-live="polite"
            className="absolute right-3 bottom-3 bg-black/60 px-2 py-1 text-xs text-white"
          >
            {index + 1} / {images.length}
          </p>
        </>
      )}
    </Carousel>
  );
};

const VenueGallery = ({ name, coverPhoto, photos }: VenueGalleryProps) => {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const images = [
    ...new Set(
      [coverPhoto, ...(photos ?? [])].map(mediaUrl).filter(Boolean) as string[]
    ),
  ];
  if (images.length === 0) images.push(venuePlaceholder);

  const tiles = images.slice(1, 5);
  const open = (index: number) => setViewerIndex(index);

  return (
    <>
      <PhotoCarousel
        images={images}
        name={name}
        className="-mx-gutter sm:hidden"
        imageClassName="aspect-[4/3] w-full object-cover"
      />

      <div className="relative hidden sm:block">
        <div
          className={cn(
            'grid h-[clamp(18rem,40vw,28rem)] gap-2',
            tiles.length === 0
              ? 'grid-cols-1'
              : tiles.length === 1
                ? 'grid-cols-2'
                : 'grid-cols-4 grid-rows-2'
          )}
        >
          {[images[0], ...tiles].map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => open(i)}
              aria-label={`Open photo ${i + 1} of ${images.length}`}
              className={cn(
                'group relative overflow-hidden bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                i === 0 && tiles.length > 1 && 'col-span-2 row-span-2',
                tiles.length === 2 && i > 0 && 'col-span-2',
                tiles.length === 3 && i === 3 && 'col-span-2'
              )}
            >
              <img
                src={src}
                alt=""
                loading={i === 0 ? 'eager' : 'lazy'}
                className="size-full object-cover transition-[filter] group-hover:brightness-90"
              />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => open(0)}
            className="absolute right-3 bottom-3 shadow-md"
          >
            <Images aria-hidden="true" />
            Show all {images.length} photos
          </Button>
        )}
      </div>

      <Dialog
        open={viewerIndex !== null}
        onOpenChange={isOpen => !isOpen && setViewerIndex(null)}
      >
        <DialogContent className="max-w-[min(64rem,calc(100vw-2rem))]! gap-3 border-0 bg-background p-3 sm:p-4">
          <DialogTitle className="pr-8">{name}</DialogTitle>
          <DialogDescription className="sr-only">
            Use the arrow keys or buttons to move between photos.
          </DialogDescription>
          {viewerIndex !== null && (
            <PhotoCarousel
              images={images}
              name={name}
              startIndex={viewerIndex}
              arrowKeys
              imageClassName="max-h-[75svh] w-full object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default VenueGallery;
