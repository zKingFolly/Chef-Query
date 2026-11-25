import { CircleAlert, CircleCheck } from 'lucide-react';

export default function FormAlert({ tone = 'error', children }) {
  if (!children) return null;
  const isError = tone === 'error';
  const Icon = isError ? CircleAlert : CircleCheck;
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-field border px-4 py-3 text-sm ${
        isError ? 'border-danger/40 bg-danger/10 text-ink' : 'border-success/40 bg-success/10 text-ink'
      }`}
    >
      <Icon className={`mt-0.5 size-4 shrink-0 ${isError ? 'text-danger' : 'text-success'}`} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
