import { Plus } from 'lucide-react';
import Reveal from '../Reveal';

// Answers reflect confirmed decisions in PROJECT-SPEC.md only. "Is it free?" is left out
// on purpose: pricing has not been decided.
const FAQS = [
  {
    q: 'Do I need an account to browse?',
    a: 'No. You can search, read recipes, use What’s In My Kitchen?, Budget Meals and Cooking Mode without signing in. An account is only needed to save favourites, build collections, keep your history and publish recipes.',
  },
  {
    q: 'How accurate are the prices?',
    a: 'They are estimates, not quotes. Each one shows when prices were last updated and where they came from. Real market prices change, so treat them as a guide. If we don’t have reliable prices for a recipe, we show “estimate unavailable” instead of a made-up number.',
  },
  {
    q: 'What if I’m missing an ingredient?',
    a: 'What’s In My Kitchen? always lists the ingredients you don’t have, so you know before you start. Many recipes also include substitutions from their creator. These are suggestions that may change the taste, not guaranteed equivalents.',
  },
  {
    q: 'Does it work on my phone?',
    a: 'Yes. Chef Query is a web app that works in your phone’s browser, and Cooking Mode is designed for phones first. There is no separate app to install.',
  },
];

export default function LandingFaq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
      <Reveal className="lg:sticky lg:top-28 lg:self-start">
        <p className="label-caps text-lime-ink">FAQ</p>
        <h2 id="faq-title" className="mt-4 text-4xl leading-[0.98] font-bold sm:text-6xl">
          Questions, answered plainly.
        </h2>
      </Reveal>
      <Reveal delay={80} className="border-t border-dashed border-line">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group border-b border-dashed border-line">
            <summary className="flex cursor-pointer items-center justify-between gap-6 rounded-lg py-5 font-display text-xl font-semibold transition-colors hover:text-primary-ink sm:text-2xl">
              {q}
              <Plus
                className="size-5 shrink-0 text-ink-3 transition-transform duration-200 group-open:rotate-45 group-open:text-primary-ink"
                aria-hidden="true"
              />
            </summary>
            <p className="max-w-2xl pb-7 text-ink-2">{a}</p>
          </details>
        ))}
      </Reveal>
    </section>
  );
}
