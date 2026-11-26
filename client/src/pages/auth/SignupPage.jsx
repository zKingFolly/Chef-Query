import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useFormFields, { focusFirstInvalid } from '../../hooks/useFormFields';
import { PASSWORD_MIN, hasErrors, validateSignup } from '../../lib/validation';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import PasswordField from '../../components/ui/PasswordField';
import FormAlert from '../../components/ui/FormAlert';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef(null);
  const { values, setErrors, bind } = useFormFields({ fullName: '', username: '', email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = typeof location.state?.from === 'string' ? location.state.from : '/discover';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const errors = validateSignup(values);
    if (hasErrors(errors)) {
      setErrors(errors);
      focusFirstInvalid(formRef.current);
      return;
    }
    setSubmitting(true);
    try {
      await signup(values);
      navigate(from, { replace: true });
    } catch (error) {
      if (error.fields) {
        setErrors(error.fields);
        focusFirstInvalid(formRef.current);
      }
      setFormError(error.message || 'Something went wrong. Try again.');
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold sm:text-4xl">Start cooking with us</h1>
      <p className="mt-3 text-ink-2">Save recipes, build collections and share the dishes your family makes best.</p>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
        <FormAlert>{formError}</FormAlert>
        <Field id="signup-name" label="Full name" autoComplete="name" {...bind('fullName')} />
        <Field
          id="signup-username"
          label="Username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          hint="Shown on recipes you publish."
          {...bind('username')}
        />
        <Field id="signup-email" label="Email" type="email" autoComplete="email" inputMode="email" {...bind('email')} />
        <PasswordField
          id="signup-password"
          label="Password"
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN} characters.`}
          {...bind('password')}
        />
        <Button type="submit" size="lg" loading={submitting} className="mt-1 w-full">
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-8 text-ink-2">
        Already have an account?{' '}
        <Link
          to="/login"
          state={location.state}
          className="font-semibold text-primary-ink underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
