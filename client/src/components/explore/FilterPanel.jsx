import { CATEGORIES } from '../../lib/categories';
import { DIFFICULTY_LABELS } from '../../lib/format';
import IngredientChipInput from '../IngredientChipInput';
import BaseOptionGroup from '../ui/OptionGroup';

export const TIME_OPTIONS = [
  { value: '', label: 'Any time' },
  { value: '30', label: 'Under 30 min' },
  { value: '60', label: 'Under 1 hour' },
  { value: '120', label: 'Under 2 hours' },
];

export const DIFFICULTY_OPTIONS = [
  { value: '', label: 'Any' },
  ...Object.entries(DIFFICULTY_LABELS).map(([value, label]) => ({ value, label })),
];

export const CATEGORY_OPTIONS = [{ value: '', label: 'All' }, ...CATEGORIES.map((c) => ({ value: c.slug, label: c.label }))];

function OptionGroup(props) {
  return <BaseOptionGroup className="border-b border-dashed border-line pb-5" {...props} />;
}

/**
 * Every change applies immediately (Explore writes it to the URL).
 * `idPrefix` keeps ids/names unique if two panels exist at once.
 */
export default function FilterPanel({ filters, cuisines, onChange, idPrefix }) {
  const cuisineOptions = [{ value: '', label: 'All' }, ...cuisines.map((cuisine) => ({ value: cuisine, label: cuisine }))];

  return (
    <div className="flex flex-col gap-5">
      <IngredientChipInput
        id={`${idPrefix}-ingredients`}
        label="Must include"
        value={filters.ingredients}
        onChange={(ingredients) => onChange({ ingredients })}
        placeholder="e.g. plantain"
        hint="Recipes must use every ingredient listed."
      />
      <hr className="border-dashed border-line" />
      <OptionGroup
        legend="Category"
        name={`${idPrefix}-category`}
        options={CATEGORY_OPTIONS}
        value={filters.category}
        onChange={(category) => onChange({ category })}
      />
      <OptionGroup
        legend="Cooking time"
        name={`${idPrefix}-time`}
        options={TIME_OPTIONS}
        value={filters.maxTime}
        onChange={(maxTime) => onChange({ maxTime })}
      />
      <OptionGroup
        legend="Difficulty"
        name={`${idPrefix}-difficulty`}
        options={DIFFICULTY_OPTIONS}
        value={filters.difficulty}
        onChange={(difficulty) => onChange({ difficulty })}
      />
      <OptionGroup
        legend="Cuisine"
        name={`${idPrefix}-cuisine`}
        options={cuisineOptions}
        value={filters.cuisine}
        onChange={(cuisine) => onChange({ cuisine })}
      />
    </div>
  );
}
