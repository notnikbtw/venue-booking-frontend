import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@components/ui/carousel';
import type { ResponsiveImage } from '@/types/image';

type CarouselComponentProps = {
  /** Plain URLs (e.g. uploaded venue photos) or pre-cropped responsive sets. */
  images: (string | ResponsiveImage)[];
};

const imageClass =
  'block w-full aspect-[4/3] sm:aspect-video lg:aspect-[3/1] object-cover';

const arrowClass =
  'border-0 bg-black/40 hover:bg-black/60 dark:bg-black/40 dark:hover:bg-black/60 text-white hover:text-white z-2';

export function CarouselComponent({ images }: CarouselComponentProps) {
  return (
    <Carousel opts={{ align: 'start', loop: true }} className="w-full">
      <CarouselContent>
        {images.map((image, index) => {
          const imgProps = {
            loading: index === 0 ? 'eager' : 'lazy',
            decoding: 'async',
            className: imageClass,
          } as const;

          return (
            <CarouselItem key={typeof image === 'string' ? image : image.lg}>
              {typeof image === 'string' ? (
                <img src={image} alt={`Photo ${index + 1}`} {...imgProps} />
              ) : (
                // Each breakpoint gets an image cropped to the ratio it is shown at,
                // so no device downloads pixels that object-cover would hide.
                <picture>
                  <source media="(min-width: 64rem)" srcSet={image.lg} />
                  <source media="(min-width: 40rem)" srcSet={image.md} />
                  <img src={image.sm} alt={image.alt} {...imgProps} />
                </picture>
              )}
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselPrevious className={`left-3 ${arrowClass}`} />
      <CarouselNext className={`right-3 ${arrowClass}`} />
    </Carousel>
  );
}
