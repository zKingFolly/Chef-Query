// TEMPORARY (Milestone 1): stands in for screens built in Milestones 2–4.
// Delete once every route renders its real page.
export default function PageStub({ eyebrow, title, description }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-14 lg:px-12">
      {eyebrow && <p className="label-caps text-lime-ink">{eyebrow}</p>}
      <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{title}</h1>
      {description && <p className="mt-4 max-w-xl text-lg text-ink-2">{description}</p>}
      <p className="mt-10 max-w-xl border-t border-dashed border-line pt-5 text-sm text-ink-3">
        This screen is not built yet. It is scheduled for a later Phase 1 milestone.
      </p>
    </section>
  );
}
