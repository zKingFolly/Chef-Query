import { useCallback, useState } from 'react';

/** Controlled field values + per-field errors. A field's error clears as soon as it is edited. */
export default function useFormFields(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const bind = useCallback(
    (name) => ({
      name,
      value: values[name],
      error: errors[name],
      onChange: (event) => {
        const { value } = event.target;
        setValues((current) => ({ ...current, [name]: value }));
        setErrors((current) => {
          if (!current[name]) return current;
          const next = { ...current };
          delete next[name];
          return next;
        });
      },
    }),
    [values, errors],
  );

  return { values, errors, setErrors, bind };
}

/** Moves focus to the first invalid field after errors render. */
export function focusFirstInvalid(form) {
  requestAnimationFrame(() => form?.querySelector('[aria-invalid="true"]')?.focus());
}
