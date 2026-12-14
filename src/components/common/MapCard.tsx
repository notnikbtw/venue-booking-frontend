import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { fadeInUp } from '@/lib/motion';
import { defaultViewport } from '@/lib/motion';
import { cn } from '@/lib/utils';
import mapPreview from '@/assets/map-preview.svg';

type MapCardProps = {
  mapLabel?: string;
  caption?: string;
  className?: string;
};

/**
 * A static map preview that links to /explore. The interactive Google Map is
 * only loaded there, so the landing page doesn't download it (or get billed for it).
 */
export const MapCard = ({
  mapLabel = 'Explore the map',
  caption = 'Live availability · Real venues',
  className,
}: MapCardProps) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={defaultViewport}
      custom={1}
      variants={fadeInUp}
      className={cn('border p-6 flex flex-col gap-4', className)}
    >
      <Link
        to="/explore"
        className="group relative block w-full overflow-hidden aspect-3/2 focus-visible:outline-2 focus-visible:outline-(--fourth-color)"
      >
        <img
          src={mapPreview}
          alt="Map with venue pins"
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 whitespace-nowrap bg-black/70 px-4 py-2 text-xs tracking-widest uppercase text-white">
          {mapLabel}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
      {caption && (
        <p className="text-center text-xs text-muted-foreground tracking-wide uppercase">
          {caption}
        </p>
      )}
    </motion.div>
  );
};
