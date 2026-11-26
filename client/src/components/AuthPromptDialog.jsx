import { Link, useLocation } from 'react-router-dom';
import Button from './ui/Button';
import Sheet from './ui/Sheet';

/** Shown when a signed-out visitor tries an account-only action. Returns them here after signing in. */
export default function AuthPromptDialog({ open, onClose, title, message }) {
  const location = useLocation();
  const state = { from: location.pathname + location.search };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button as={Link} to="/signup" state={state} size="lg" className="flex-1">
            Create an account
          </Button>
          <Button as={Link} to="/login" state={state} size="lg" variant="secondary" className="flex-1">
            Sign in
          </Button>
        </div>
      }
    >
      <p className="text-ink-2">{message}</p>
    </Sheet>
  );
}
