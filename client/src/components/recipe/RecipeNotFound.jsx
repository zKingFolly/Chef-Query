import { Link } from 'react-router-dom';
import Button from '../ui/Button';

export default function RecipeNotFound({ message }) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-5 py-14 text-center">
      <div aria-hidden="true" className="size-28 rounded-full bg-surface-2 p-[9%]">
        <div className="size-full rounded-full border border-dashed border-ink-3/40" />
      </div>
      <h1 className="mt-8 text-4xl font-bold sm:text-5xl">Recipe not found</h1>
      <p className="mt-4 max-w-md text-ink-2">
        {message || 'It may have been removed by its author, or the link may be wrong.'}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button as={Link} to="/explore" size="lg">
          Search recipes
        </Button>
        <Button as={Link} to="/discover" size="lg" variant="secondary">
          Go to Discover
        </Button>
      </div>
    </section>
  );
}
