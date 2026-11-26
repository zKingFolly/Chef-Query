import { useState } from 'react';
import { pickPalette, seedFrom } from '../lib/plateArt';
import PlateArt from './PlateArt';

/**
 * Recipe photo, or a painted plate when there is no photo (or it fails to load).
 * shape="plate": circular crop. shape="frame": rectangular, plate centred on a warm surface.
 * Photos need recipe.image = { url, alt }.
 */
export default function RecipeImage({ recipe, shape = 'plate', className = '' }) {
  const [failed, setFailed] = useState(false);
  const photo = recipe.image?.url && !failed ? recipe.image : null;

  if (photo) {
    return (
      <img
        src={photo.url}
        alt={photo.alt || recipe.title}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-cover ${shape === 'plate' ? 'aspect-square rounded-full' : 'rounded-card'} ${className}`}
      />
    );
  }

  const plate = <PlateArt palette={pickPalette(recipe)} seed={seedFrom(recipe.slug ?? recipe.title)} />;
  if (shape === 'plate') return <div className={className}>{plate}</div>;

  return (
    <div className={`grid place-items-center overflow-hidden rounded-card bg-surface-2 ${className}`}>
      {/* Turns like a plate being presented when a parent .group is hovered */}
      <div className="w-[62%] drop-shadow-[0_14px_18px_rgba(0,0,0,0.3)] transition-transform duration-500 ease-out group-hover:rotate-10">
        {plate}
      </div>
    </div>
  );
}
