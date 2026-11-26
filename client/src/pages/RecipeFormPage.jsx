import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CircleAlert, Lock, Trash2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import useAsync from '../hooks/useAsync';
import { createRecipe, deleteRecipe, getRecipeForEdit, updateRecipe } from '../services/myRecipeService';
import { CATEGORIES } from '../lib/categories';
import { DIFFICULTY_LABELS } from '../lib/format';
import { ALLERGEN_TAGS, DIETARY_TAGS, validateRecipe } from '../lib/recipeValidation';
import { hasErrors } from '../lib/validation';
import Field from '../components/ui/Field';
import Button from '../components/ui/Button';
import ErrorState from '../components/ui/ErrorState';
import ConfirmDialog from '../components/ConfirmDialog';
import IngredientsEditor from '../components/recipe-form/IngredientsEditor';
import StepsEditor from '../components/recipe-form/StepsEditor';
import SubstitutionsEditor from '../components/recipe-form/SubstitutionsEditor';
import ImagePicker from '../components/recipe-form/ImagePicker';
import RecipeNotFound from '../components/recipe/RecipeNotFound';

let tmpCounter = 0;
const tmpId = () => `tmp-${(tmpCounter += 1)}`;
const newIngredient = () => ({ id: tmpId(), name: '', quantity: '', unit: 'cup', note: '' });
const newStep = () => ({ id: tmpId(), text: '', timerMinutes: '' });
const newSubstitution = () => ({ id: tmpId(), ingredientId: '', alternative: '', note: '' });
const str = (value) => (value == null ? '' : String(value));

const TAG_LABELS = {
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  'gluten-free': 'Gluten-free',
  dairy: 'Dairy',
  eggs: 'Eggs',
  fish: 'Fish',
  shellfish: 'Shellfish (incl. crayfish)',
  peanuts: 'Peanuts',
  gluten: 'Gluten',
};

function emptyForm() {
  return {
    title: '',
    description: '',
    category: '',
    cuisine: 'Nigerian',
    difficulty: '',
    prepTime: '',
    cookTime: '',
    servings: '4',
    image: null,
    ingredients: [newIngredient(), newIngredient(), newIngredient()],
    steps: [newStep(), newStep()],
    substitutions: [],
    tipsText: '',
    notes: '',
    dietary: [],
    allergens: [],
  };
}

function formFromRecipe(recipe) {
  return {
    title: recipe.title,
    description: recipe.description ?? '',
    category: recipe.category ?? '',
    cuisine: recipe.cuisine ?? '',
    difficulty: recipe.difficulty ?? '',
    prepTime: str(recipe.prepTime),
    cookTime: str(recipe.cookTime),
    servings: str(recipe.servings),
    image: recipe.image,
    ingredients: recipe.ingredients.length
      ? recipe.ingredients.map((row) => ({ ...row, quantity: str(row.quantity), note: row.note ?? '' }))
      : [newIngredient()],
    steps: recipe.steps.length ? recipe.steps.map((row) => ({ id: row.id, text: row.text, timerMinutes: str(row.timerMinutes) })) : [newStep()],
    substitutions: recipe.substitutions.map((row) => ({ ...row, note: row.note ?? '' })),
    tipsText: recipe.tips.join('\n'),
    notes: recipe.notes ?? '',
    dietary: recipe.dietary,
    allergens: recipe.allergens,
  };
}

function toInput({ tipsText, ...form }) {
  return { ...form, tips: tipsText.split('\n') };
}

const fieldId = (key) => `rf-${key.replaceAll('.', '-')}`;

function FormSection({ number, title, description, id, error, children }) {
  return (
    <section aria-labelledby={`${id}-title`} id={id} className="scroll-mt-6 border-t border-dashed border-line pt-8 md:grid md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
      <div className="mb-6 md:mb-0">
        <p className="font-display text-5xl leading-none font-bold text-line" aria-hidden="true">
          {String(number).padStart(2, '0')}
        </p>
        <h2 id={`${id}-title`} className="mt-3 text-2xl font-bold">
          {title}
        </h2>
        {description && <p className="mt-2 text-sm text-ink-3">{description}</p>}
        {error && (
          <p className="mt-3 text-sm font-medium text-danger" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function TagChecklist({ legend, name, tags, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => {
          const checked = value.includes(tag);
          return (
            <label
              key={tag}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
                checked ? 'border-lime bg-lime/12 text-lime-ink' : 'border-line text-ink-2 hover:border-ink-3'
              }`}
            >
              <input
                type="checkbox"
                name={name}
                checked={checked}
                onChange={() => onChange(checked ? value.filter((item) => item !== tag) : [...value, tag])}
                className="sr-only"
              />
              {TAG_LABELS[tag]}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function RecipeForm({ existing }) {
  const navigate = useNavigate();
  const toast = useToast();
  const initial = useMemo(() => (existing ? formFromRecipe(existing) : emptyForm()), [existing]);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(null); // 'draft' | 'published' | null
  const [attempted, setAttempted] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const summaryRef = useRef(null);

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  useEffect(() => {
    if (!dirty || submitting) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, submitting]);

  const set = (patch) => setForm((current) => ({ ...current, ...patch }));
  const clearErrors = (prefix) =>
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !key.startsWith(prefix))));

  // Repeatable lists. Structural changes clear that list's errors, since errors are keyed by row index.
  const list = (name, makeRow) => ({
    rows: form[name],
    onChange: (index, patch) => {
      setForm((current) => ({ ...current, [name]: current[name].map((row, i) => (i === index ? { ...row, ...patch } : row)) }));
      setErrors((current) => {
        const next = { ...current };
        for (const field of Object.keys(patch)) delete next[`${name}.${index}.${field}`];
        delete next[name];
        return next;
      });
    },
    onAdd: () => {
      setForm((current) => ({ ...current, [name]: [...current[name], makeRow()] }));
      clearErrors(name);
    },
    onRemove: (index) => {
      setForm((current) => ({ ...current, [name]: current[name].filter((_, i) => i !== index) }));
      clearErrors(name);
    },
    onMove: (index, delta) => {
      setForm((current) => {
        const rows = [...current[name]];
        const target = index + delta;
        if (target < 0 || target >= rows.length) return current;
        [rows[index], rows[target]] = [rows[target], rows[index]];
        return { ...current, [name]: rows };
      });
      clearErrors(name);
    },
  });

  const bind = (key) => ({
    id: fieldId(key),
    value: form[key],
    error: errors[key],
    onChange: (event) => {
      set({ [key]: event.target.value });
      if (errors[key]) clearErrors(key);
    },
  });

  const submit = async (status) => {
    const input = toInput(form);
    const found = validateRecipe(input, { status });
    setAttempted(status);
    if (hasErrors(found)) {
      setErrors(found);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setErrors({});
    setSubmitting(status);
    try {
      const saved = existing ? await updateRecipe(existing.id, input, { status }) : await createRecipe(input, { status });
      toast(status === 'published' ? (existing?.status === 'published' ? 'Changes saved' : 'Recipe published') : 'Draft saved');
      navigate(`/recipes/${saved.slug}`, { replace: !existing });
    } catch (error) {
      setSubmitting(null);
      if (error.fields) {
        setErrors(error.fields);
        requestAnimationFrame(() => summaryRef.current?.focus());
      } else {
        toast(error.message || 'Could not save the recipe. Try again.', { tone: 'error' });
      }
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteRecipe(existing.id);
      toast('Recipe deleted');
      navigate('/discover', { replace: true });
    } catch (error) {
      setDeleting(false);
      toast(error.message || 'Could not delete the recipe. Try again.', { tone: 'error' });
    }
  };

  const errorEntries = Object.entries(errors);
  const isPublished = existing?.status === 'published';

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-12 sm:px-8 md:pt-12 lg:px-12">
      <header className="max-w-3xl">
        <p className="label-caps text-lime-ink">{existing ? 'Edit recipe' : 'Share a recipe'}</p>
        <h1 className="mt-3 text-5xl leading-[0.95] font-bold sm:text-6xl">
          {existing ? existing.title : 'Write it down for the next cook.'}
        </h1>
        <p className="mt-4 flex items-center gap-2 text-ink-2">
          {existing && !isPublished && <Lock className="size-4 text-ink-3" aria-hidden="true" />}
          {existing
            ? isPublished
              ? 'This recipe is published. Changes go live when you save.'
              : 'This is a draft. Only you can see it until you publish.'
            : 'Save a draft any time, which only needs a title. Publishing checks that everything is complete.'}
        </p>
      </header>

      {errorEntries.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="mt-8 rounded-panel border border-danger/50 bg-danger/8 p-5 outline-none focus-visible:outline-2 focus-visible:outline-danger sm:p-6"
        >
          <p className="flex items-center gap-2 font-semibold text-ink">
            <CircleAlert className="size-5 text-danger" aria-hidden="true" />
            Fix {errorEntries.length === 1 ? 'this' : `these ${errorEntries.length} things`} before{' '}
            {attempted === 'published' ? 'publishing' : 'saving'}:
          </p>
          <ul className="mt-3 flex flex-col gap-1.5 pl-7 text-sm">
            {errorEntries.map(([key, message]) => (
              <li key={key}>
                <a
                  href={`#${fieldId(key)}`}
                  onClick={(event) => {
                    event.preventDefault();
                    const target = document.getElementById(fieldId(key));
                    target?.scrollIntoView({ block: 'center' });
                    target?.focus?.();
                  }}
                  className="text-ink-2 underline decoration-danger/50 underline-offset-4 hover:text-ink"
                >
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={(event) => event.preventDefault()} noValidate className="mt-10 flex flex-col gap-12">
        <FormSection number={1} id="rf-basics" title="The basics" description="What it is and how long it takes.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Title" className="sm:col-span-2" maxLength={100} {...bind('title')} placeholder="e.g. Banga soup" />
            <Field
              as="textarea"
              label="Short description"
              className="sm:col-span-2"
              maxLength={500}
              rows={3}
              hint="One or two sentences: what makes this dish good?"
              {...bind('description')}
            />
            <Field as="select" label="Category" {...bind('category')}>
              <option value="">Choose a category</option>
              {CATEGORIES.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.label}
                </option>
              ))}
            </Field>
            <Field label="Cuisine" maxLength={40} {...bind('cuisine')} />
            <Field as="select" label="Difficulty" {...bind('difficulty')}>
              <option value="">Choose difficulty</option>
              {Object.entries(DIFFICULTY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Field>
            <Field label="Serves" type="number" inputMode="numeric" min="1" max="24" {...bind('servings')} />
            <Field label="Prep time (minutes)" type="number" inputMode="numeric" min="0" {...bind('prepTime')} />
            <Field label="Cook time (minutes)" type="number" inputMode="numeric" min="0" {...bind('cookTime')} />
          </div>
        </FormSection>

        <FormSection
          number={2}
          id="rf-ingredients"
          title="Ingredients"
          description="Give each one its own amount and unit. Use “to taste” for salt and similar."
          error={errors.ingredients}
        >
          <IngredientsEditor errors={errors} {...list('ingredients', newIngredient)} />
        </FormSection>

        <FormSection number={3} id="rf-steps" title="Method" description="One action per step. Add a timer where waiting matters." error={errors.steps}>
          <StepsEditor errors={errors} {...list('steps', newStep)} />
        </FormSection>

        <FormSection
          number={4}
          id="rf-extras"
          title="Swaps, tips & dietary"
          description="All optional. Swaps are shown as your suggestions, not guarantees."
        >
          <div className="flex flex-col gap-8">
            <div>
              <h3 className="mb-3 font-semibold text-ink">Ingredient swaps</h3>
              <SubstitutionsEditor ingredients={form.ingredients} errors={errors} {...list('substitutions', newSubstitution)} />
            </div>
            <Field
              as="textarea"
              id="rf-tips"
              label="Tips"
              rows={3}
              hint="One tip per line."
              value={form.tipsText}
              onChange={(event) => set({ tipsText: event.target.value })}
            />
            <Field as="textarea" label="Notes" rows={2} {...bind('notes')} hint="Anything else, like where the recipe comes from." />
            <TagChecklist legend="Suitable for" name="dietary" tags={DIETARY_TAGS} value={form.dietary} onChange={(dietary) => set({ dietary })} />
            <TagChecklist legend="Contains" name="allergens" tags={ALLERGEN_TAGS} value={form.allergens} onChange={(allergens) => set({ allergens })} />
          </div>
        </FormSection>

        <FormSection number={5} id="rf-photo" title="Photo" description="Optional.">
          <ImagePicker image={form.image} title={form.title} category={form.category} onChange={(image) => set({ image })} />
        </FormSection>

        {/* Sticky action bar (sits above the mobile bottom navigation) */}
        <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 -mx-5 border-t border-line bg-bg/90 px-5 py-4 backdrop-blur-md sm:-mx-8 sm:px-8 md:bottom-0 lg:-mx-12 lg:px-12">
          <div className="flex flex-wrap items-center gap-3">
            {existing && (
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                disabled={Boolean(submitting)}
                className="inline-flex h-11 items-center gap-2 rounded-field px-4 font-semibold text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
              >
                <Trash2 className="size-4" aria-hidden="true" /> Delete
              </button>
            )}
            <span className="hidden flex-1 text-sm text-ink-3 sm:block">{dirty ? 'Unsaved changes' : existing ? 'No changes yet' : ''}</span>
            <div className="ml-auto flex gap-3">
              {existing && (
                <Button as={Link} to={`/recipes/${existing.slug}`} variant="ghost">
                  Cancel
                </Button>
              )}
              <Button variant="secondary" onClick={() => submit('draft')} loading={submitting === 'draft'} disabled={Boolean(submitting)}>
                {isPublished ? 'Move to drafts' : 'Save draft'}
              </Button>
              <Button onClick={() => submit('published')} loading={submitting === 'published'} disabled={Boolean(submitting)}>
                {isPublished ? 'Save changes' : 'Publish'}
              </Button>
            </div>
          </div>
        </div>
      </form>

      {existing && (
        <ConfirmDialog
          open={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          onConfirm={confirmDelete}
          busy={deleting}
          title="Delete this recipe?"
          message={`“${existing.title}” will be removed for everyone, including from people's favourites. This cannot be undone.`}
          confirmLabel="Delete recipe"
        />
      )}
    </div>
  );
}

function EditRecipe() {
  const { slug } = useParams();
  const recipe = useAsync(() => getRecipeForEdit(slug), [slug]);

  if (recipe.status === 'loading') {
    return (
      <div className="grid min-h-[50vh] place-items-center" role="status">
        <span className="size-8 animate-spin rounded-full border-2 border-line border-t-primary" aria-hidden="true" />
        <span className="sr-only">Loading recipe</span>
      </div>
    );
  }
  if (recipe.status === 'error') {
    if (recipe.error?.status === 403) return <RecipeNotFound message="You can only edit recipes you created." />;
    if (recipe.error?.status === 404) return <RecipeNotFound message={recipe.error.message} />;
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <ErrorState message={recipe.error?.message} onRetry={recipe.reload} />
      </div>
    );
  }
  return <RecipeForm key={recipe.data.id} existing={recipe.data} />;
}

export default function RecipeFormPage({ mode }) {
  return mode === 'edit' ? <EditRecipe /> : <RecipeForm existing={null} />;
}
