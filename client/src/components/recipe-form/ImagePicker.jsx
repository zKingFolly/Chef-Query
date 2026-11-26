import { useRef, useState } from 'react';
import { ImagePlus, LoaderCircle } from 'lucide-react';
import { uploadRecipeImage } from '../../services/uploadService';
import RecipeImage from '../RecipeImage';
import Field from '../ui/Field';

/** Optional recipe photo. Without one, recipes show a painted plate (preview included). */
export default function ImagePicker({ image, title, category, onChange }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  const pick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // allow choosing the same file again
    if (!file) return;
    setStatus({ state: 'uploading', message: '' });
    try {
      const { url } = await uploadRecipeImage(file);
      onChange({ url, alt: image?.alt ?? '' });
      setStatus({ state: 'idle', message: '' });
    } catch (error) {
      setStatus({ state: 'error', message: error.message || 'That photo could not be added. Try another.' });
    }
  };

  const previewRecipe = { title: title || 'New recipe', category, image, slug: title };

  return (
    <div className="grid gap-6 md:grid-cols-[16rem_minmax(0,1fr)] md:items-start">
      <RecipeImage recipe={previewRecipe} shape="frame" className="aspect-4/3" />
      <div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" id="rf-image" />
        <div className="flex flex-wrap gap-2.5">
          <label
            htmlFor="rf-image"
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-field border border-line bg-surface-2 px-5 font-semibold text-ink transition-colors hover:border-ink-3 has-focus-visible:outline-2 has-focus-visible:outline-primary"
          >
            {status.state === 'uploading' ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="size-4" aria-hidden="true" />
            )}
            {status.state === 'uploading' ? 'Adding photo…' : image ? 'Replace photo' : 'Add a photo'}
          </label>
          {image && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex h-11 items-center rounded-field px-4 font-semibold text-ink-2 transition-colors hover:bg-surface-2 hover:text-danger"
            >
              Remove
            </button>
          )}
        </div>
        <p className="mt-2 text-sm text-ink-3" role={status.state === 'error' ? 'alert' : undefined}>
          {status.state === 'error' ? (
            <span className="text-danger">{status.message}</span>
          ) : (
            'Optional. JPG, PNG or WebP up to 8 MB. Without a photo, a painted plate is shown, as in the preview.'
          )}
        </p>
        {image && (
          <Field
            id="rf-image-alt"
            label="Describe the photo"
            className="mt-5"
            value={image.alt ?? ''}
            onChange={(event) => onChange({ ...image, alt: event.target.value })}
            hint="Helps people using screen readers, e.g. “Jollof rice with fried plantain on a white plate”."
          />
        )}
      </div>
    </div>
  );
}
