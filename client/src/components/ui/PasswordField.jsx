import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Field from './Field';

export default function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <Field
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="grid size-9 place-items-center rounded-lg text-ink-3 transition-colors hover:text-ink"
        >
          <Icon className="size-4.5" aria-hidden="true" />
        </button>
      }
    />
  );
}
