import { useState } from 'react';
import { ImageIcon } from 'lucide-react';

/**
 * Recipe photo, or an empty-image icon when there is no photo (or it fails to load).
 * shape="plate": circular crop. shape="frame": rectangular.
 * Photos need recipe.image = { url, alt }; sourced photos may also carry their credits.
 */
export default function RecipeImage({ recipe, shape = 'plate', className = '', showCredit = true }) {
  const [failed, setFailed] = useState(false);
  const photo = recipe.image?.url && !failed ? recipe.image : null;

  if (photo) {
    return (
      <div className={`relative ${shape === 'plate' ? 'aspect-square overflow-hidden rounded-full' : 'overflow-hidden rounded-card'} ${className}`}>
        <img
          src={photo.url}
          alt={photo.alt || recipe.title}
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
        {showCredit && photo.credit && (
          <span className="absolute bottom-1 right-1 flex max-w-[calc(100%-0.5rem)] items-center gap-1 rounded bg-black/75 px-1.5 py-1 text-[9px] leading-none text-white shadow-sm">
            <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="truncate underline decoration-white/50 underline-offset-2" aria-label={`Photo by ${photo.credit}; view source`}>
              Photo: {photo.credit}
            </a>
            <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="shrink-0 underline decoration-white/50 underline-offset-2" aria-label={`License: ${photo.license}`}>
              {photo.license}
            </a>
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`grid place-items-center bg-surface-2 text-ink-3 ${shape === 'plate' ? 'aspect-square rounded-full' : 'rounded-card'} ${className}`}
    >
      <ImageIcon className="size-[38%] max-h-16 max-w-16" strokeWidth={1.4} />
    </div>
  );
}
