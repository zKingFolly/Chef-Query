import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { requestPasswordReset } from '../../services/authService';
import useFormFields, { focusFirstInvalid } from '../../hooks/useFormFields';
import { validateEmail } from '../../lib/validation';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import FormAlert from '../../components/ui/FormAlert';

export default function ForgotPasswordPage() {
  const formRef = useRef(null);
  const { values, setErrors, bind } = useFormFields({ email: '' });
  const [status, setStatus] = useState({ state: 'idle', message: '' }); // idle | submitting | sent | error

  const handleSubmit = async (event) => {
    event.preventDefault();
    const emailError = validateEmail(values.email);
    if (emailError) {
      setErrors({ email: emailError });
      focusFirstInvalid(formRef.current);
      return;
    }
    setStatus({ state: 'submitting', message: '' });
    try {
      const result = await requestPasswordReset(values.email);
      setStatus({ state: 'sent', message: result.message });
    } catch (error) {
      if (error.fields) setErrors(error.fields);
      setStatus({ state: 'error', message: error.message || 'Something went wrong. Try again.' });
    }
  };

  return (
    <>
      <h1 className="text-4xl font-bold sm:text-5xl">Reset your password</h1>
      <p className="mt-3 text-ink-2">Enter the email you signed up with and we&apos;ll send reset instructions.</p>

      {status.state === 'sent' ? (
        <div className="mt-8 flex flex-col gap-5">
          <FormAlert tone="success">{status.message}</FormAlert>
          <Button variant="secondary" onClick={() => setStatus({ state: 'idle', message: '' })} className="self-start">
            Use a different email
          </Button>
        </div>
      ) : (
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
          {status.state === 'error' && <FormAlert>{status.message}</FormAlert>}
          <Field id="reset-email" label="Email" type="email" autoComplete="email" inputMode="email" {...bind('email')} />
          <Button type="submit" size="lg" loading={status.state === 'submitting'} className="w-full">
            {status.state === 'submitting' ? 'Sending…' : 'Send reset instructions'}
          </Button>
        </form>
      )}

      <Link
        to="/login"
        className="mt-8 inline-flex items-center gap-1.5 font-semibold text-primary-ink underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to sign in
      </Link>
    </>
  );
}
