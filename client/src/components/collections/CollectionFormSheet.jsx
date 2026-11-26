import { useState } from 'react';
import { createCollection, updateCollection } from '../../services/collectionService';
import Button from '../ui/Button';
import Field from '../ui/Field';
import FormAlert from '../ui/FormAlert';
import Sheet from '../ui/Sheet';

/** Create (no `collection`) or rename/describe an existing collection. */
export default function CollectionFormSheet({ open, onClose, collection, onSaved }) {
  return (
    <Sheet open={open} onClose={onClose} title={collection ? 'Edit collection' : 'New collection'}>
      {/* Remounted each time it opens so the fields start fresh */}
      {open && <CollectionForm collection={collection} onSaved={onSaved} onCancel={onClose} />}
    </Sheet>
  );
}

function CollectionForm({ collection, onSaved, onCancel }) {
  const [values, setValues] = useState({ name: collection?.name ?? '', description: collection?.description ?? '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (key) => (event) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!values.name.trim()) {
      setErrors({ name: 'Give the collection a name.' });
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const saved = collection ? await updateCollection(collection.id, values) : await createCollection(values);
      onSaved(saved);
    } catch (error) {
      setSaving(false);
      if (error.fields) setErrors(error.fields);
      else setFormError(error.message || 'Could not save the collection. Try again.');
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <FormAlert>{formError}</FormAlert>
      <Field
        id="collection-name"
        label="Name"
        value={values.name}
        onChange={change('name')}
        error={errors.name}
        maxLength={60}
        placeholder="e.g. Sunday soups"
        autoFocus
      />
      <Field
        as="textarea"
        id="collection-description"
        label="Description (optional)"
        rows={3}
        value={values.description}
        onChange={change('description')}
        error={errors.description}
        maxLength={200}
        placeholder="What ties these recipes together?"
      />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {collection ? 'Save changes' : 'Create collection'}
        </Button>
      </div>
    </form>
  );
}
