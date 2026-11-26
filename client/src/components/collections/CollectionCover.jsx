import RecipeImage from '../RecipeImage';

/** Up to three plates stacked like dishes on a counter; an empty dashed plate when there are none. */
export default function CollectionCover({ recipes, className = '' }) {
  if (!recipes.length) {
    return (
      <div aria-hidden="true" className={`flex h-28 items-center ${className}`}>
        <div className="size-24 rounded-full bg-surface-2 p-[9%]">
          <div className="size-full rounded-full border border-dashed border-ink-3/40" />
        </div>
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`flex h-28 items-center ${className}`}>
      {recipes.map((recipe, index) => (
        <RecipeImage
          key={recipe.id}
          recipe={recipe}
          className={`w-24 shrink-0 drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)] transition-transform duration-500 ${
            index ? '-ml-10' : ''
          } ${index === 1 ? 'group-hover:-translate-y-2 group-hover:rotate-6' : 'group-hover:rotate-12'}`}
        />
      ))}
    </div>
  );
}
