import { Heart } from 'lucide-react';
import { useState, useEffect } from 'react';
import { addFavorite, removeFavorite } from '@/api/favorites/favorites.actions';
import type { Role } from '@/types/common';
import { useAppDispatch } from '@api/hooks';
import { addError } from '@/api/error/error.slice';
import { convertError } from '@hooks/logger/errorConverter';

type FavoriteButtonProps = {
  establishmentId?: number;
  role: Role;
  className?: string;
  isFavorite?: boolean;
  onRequireSignIn?: () => void;
  showLabel?: boolean;
};

const FavoriteButton = ({
  establishmentId,
  role,
  className,
  isFavorite: initialIsFavorite = false,
  onRequireSignIn,
  showLabel = false,
}: FavoriteButtonProps) => {
  const dispatch = useAppDispatch();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsFavorite(initialIsFavorite);
  }, [initialIsFavorite]);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (role === 'GUEST') {
      onRequireSignIn?.();
      return;
    }
    if (!establishmentId || isLoading) return;

    setIsLoading(true);

    try {
      if (isFavorite) {
        await dispatch(removeFavorite(establishmentId)).unwrap();
      } else {
        await dispatch(addFavorite(establishmentId)).unwrap();
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      dispatch(addError(convertError(error)));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleFavorite}
      className={role === 'GUEST' && !onRequireSignIn ? 'hidden' : className}
      aria-label={
        showLabel
          ? undefined
          : role === 'GUEST'
            ? 'Sign in to save this venue'
            : 'Save venue'
      }
      aria-pressed={role === 'GUEST' ? undefined : isFavorite}
      disabled={isLoading}
    >
      <Heart
        aria-hidden="true"
        className={`w-5 h-5 transition-colors ${
          isFavorite ? 'fill-rp-love text-rp-love' : 'text-muted-foreground'
        } ${isLoading ? 'opacity-50' : ''}`}
      />
      {showLabel && 'Save'}
    </button>
  );
};

export default FavoriteButton;
