import { ChefHat, Compass, Share2 } from 'lucide-react';
import Reveal from '../Reveal';

const STEPS = [
  {
    icon: Compass,
    title: 'Discover',
    body: 'Search by name, by the ingredients you have, or by your budget. No account needed to look around.',
  },
  {
    icon: ChefHat,
    title: 'Cook',
    body: 'Scale the servings, check the creator’s substitutions, then follow along in Cooking Mode.',
  },
  {
    icon: Share2,
    title: 'Share',
    body: 'Sign up to publish recipes, save favourites and build collections. Drafts stay private until you publish.',
  },
];

export default function LandingHowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="border-y border-line bg-surface/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:py-20 lg:grid-cols-[0.7fr_2fr] lg:gap-16">
        <Reveal>
          <p className="label-caps text-lime-ink">How it works</p>
          <h2 id="how-title" className="mt-4 text-4xl leading-[1.3] font-bold">
            Discover. Cook. Share.
          </h2>
        </Reveal>

        <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
          <span aria-hidden="true" className="absolute top-6 right-0 left-0 hidden border-t border-dashed border-line md:block" />
          {STEPS.map(({ icon: Icon, title, body }, index) => (
            <Reveal as="li" key={title} delay={index * 100} className="group relative">
              <span className="relative grid size-12 place-items-center rounded-full border border-line bg-bg text-primary-ink transition-[scale,border-color] duration-300 group-hover:border-primary motion-safe:group-hover:scale-115">
                <Icon className="size-5" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-2xl font-bold">
                <span className="mr-2 text-ink-3">{index + 1}.</span>
                {title}
              </h3>
              <p className="mt-2 text-ink-2">{body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
