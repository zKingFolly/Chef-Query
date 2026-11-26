import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useFormFields, { focusFirstInvalid } from '../../hooks/useFormFields';
import { hasErrors, validateLogin } from '../../lib/validation';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import PasswordField from '../../components/ui/PasswordField';
import FormAlert from '../../components/ui/FormAlert';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef(null);
  const { values, setErrors, bind } = useFormFields({ email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = typeof location.state?.from === 'string' ? location.state.from : '/discover';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const errors = validateLogin(values);
    if (hasErrors(errors)) {
      setErrors(errors);
      focusFirstInvalid(formRef.current);
      return;
    }
    setSubmitting(true);
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (error) {
      if (error.fields) setErrors(error.fields);
      setFormError(error.message || 'Something went wrong. Try again.');
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold sm:text-4xl">Welcome back</h1>
      <p className="mt-3 text-ink-2">
        {location.state?.from
          ? 'Sign in to continue where you left off.'
          : 'Sign in to see your favourites, collections and recipes.'}
      </p>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
        <FormAlert>{formError}</FormAlert>
        <Field id="login-email" label="Email" type="email" autoComplete="email" inputMode="email" {...bind('email')} />
        <div>
          <PasswordField id="login-password" label="Password" autoComplete="current-password" {...bind('password')} />
          <Link
            to="/forgot-password"
            className="mt-2 inline-block text-sm font-medium text-primary-ink underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" loading={submitting} className="mt-1 w-full">
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      {import.meta.env.DEV && (
        <p className="mt-5 rounded-field border border-dashed border-line px-4 py-3 text-sm text-ink-3">
          Mock account: <span className="text-ink-2">demo@chefquery.test</span> /{' '}
          <span className="text-ink-2">cookwell123</span>
        </p>
      )}

      <p className="mt-8 text-ink-2">
        New to Chef Query?{' '}
        <Link
          to="/signup"
          state={location.state}
          className="font-semibold text-primary-ink underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
