import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center px-5 py-14 sm:px-8 lg:px-12">
      <p className="label-caps text-lime-ink">404, off the menu</p>
      <h1 className="mt-3 max-w-2xl text-5xl leading-[0.95] font-bold sm:text-7xl">This page isn&apos;t on the stove.</h1>
      <p className="mt-5 max-w-lg text-lg text-ink-2">
        The link may be old, or the recipe may have been removed by its author.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button as={Link} to="/discover" size="lg">
          Go to Discover
        </Button>
        <Button as={Link} to="/explore" size="lg" variant="secondary">
          Search recipes
        </Button>
      </div>
    </section>
  );
}
