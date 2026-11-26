import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, LoaderCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useAsync from '../../hooks/useAsync';
import { getMyRecipes } from '../../services/myRecipeService';
import { getFavouriteIds } from '../../services/favouriteService';
import { getCollections } from '../../services/collectionService';
import { uploadAvatar } from '../../services/uploadService';
import Avatar from '../../components/Avatar';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import FormAlert from '../../components/ui/FormAlert';

function Counts() {
  const counts = useAsync(() =>
    Promise.all([getMyRecipes(), getFavouriteIds(), getCollections()]).then(([recipes, favourites, collections]) => [
      { label: 'Published', value: recipes.filter((recipe) => recipe.status === 'published').length, to: '/me/recipes?status=published' },
      { label: 'Drafts', value: recipes.filter((recipe) => recipe.status === 'draft').length, to: '/me/recipes?status=draft' },
      { label: 'Favourites', value: favourites.length, to: '/favourites' },
      { label: 'Collections', value: collections.length, to: '/collections' },
    ]),
  );

  return (
    <dl className="grid grid-cols-2 border-y border-dashed border-line sm:grid-cols-4" aria-busy={counts.status === 'loading'}>
      {(counts.data ?? [{ label: 'Published' }, { label: 'Drafts' }, { label: 'Favourites' }, { label: 'Collections' }]).map((item) => (
        <div key={item.label} className="py-5 pr-4">
          <dt className="text-sm text-ink-3">{item.label}</dt>
          <dd className="mt-1">
            {item.to ? (
              <Link to={item.to} className="font-display text-3xl font-bold hover:text-primary-ink">
                {item.value}
              </Link>
            ) : (
              <span className="inline-block h-8 w-10 animate-pulse rounded bg-surface-2" />
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function ProfileTab() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ fullName: user.fullName, username: user.username, bio: user.bio ?? '' });
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const dirty =
    values.fullName !== user.fullName ||
    values.username !== user.username ||
    values.bio !== (user.bio ?? '') ||
    avatarUrl !== user.avatarUrl;

  const change = (key) => (event) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const pickAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadAvatar(file);
      setAvatarUrl(url);
    } catch (error) {
      toast(error.message || 'That photo could not be used.', { tone: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const saved = await updateProfile({ ...values, avatarUrl });
      // The server normalises (e.g. lowercase username); show what was actually stored.
      setValues({ fullName: saved.fullName, username: saved.username, bio: saved.bio ?? '' });
      toast('Profile saved');
    } catch (error) {
      if (error.fields) setErrors(error.fields);
      setFormError(error.message || 'Could not save your profile. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <Counts />

      <section aria-labelledby="profile-form-title" className="grid gap-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
        <div>
          <h2 id="profile-form-title" className="text-2xl font-bold">
            Your profile
          </h2>
          <p className="mt-2 text-sm text-ink-3">Your name, username and bio appear on recipes you publish.</p>
        </div>

        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
          <FormAlert>{formError}</FormAlert>
          <div className="flex items-center gap-4">
            <Avatar user={{ ...user, ...values, avatarUrl }} size="size-20 text-xl" />
            <div className="flex flex-wrap gap-2">
              <input id="avatar-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={pickAvatar} className="sr-only" />
              <label
                htmlFor="avatar-file"
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-field border border-line bg-surface-2 px-4 text-sm font-semibold text-ink transition-colors hover:border-ink-3 has-focus-visible:outline-2 has-focus-visible:outline-primary"
              >
                {uploading ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Camera className="size-4" aria-hidden="true" />}
                {avatarUrl ? 'Change photo' : 'Add photo'}
              </label>
              {avatarUrl && (
                <Button variant="ghost" onClick={() => setAvatarUrl(null)}>
                  Remove
                </Button>
              )}
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="profile-name" label="Full name" autoComplete="name" value={values.fullName} onChange={change('fullName')} error={errors.fullName} />
            <Field
              id="profile-username"
              label="Username"
              autoCapitalize="none"
              spellCheck={false}
              value={values.username}
              onChange={change('username')}
              error={errors.username}
            />
          </div>
          <Field
            as="textarea"
            id="profile-bio"
            label="Bio (optional)"
            rows={3}
            maxLength={200}
            value={values.bio}
            onChange={change('bio')}
            error={errors.bio}
            hint={`${values.bio.length}/200 · e.g. what you love to cook`}
          />
          <Field id="profile-email" label="Email" value={user.email} disabled hint="Changing your email isn't available yet." />
          <div>
            <Button type="submit" loading={saving} disabled={!dirty || uploading}>
              Save profile
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
