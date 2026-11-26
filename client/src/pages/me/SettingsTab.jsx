import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ThemeOptions from '../../components/ThemeOptions';
import Button from '../../components/ui/Button';

function SettingsSection({ id, title, description, children }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 border-t border-dashed border-line pt-8 first:border-0 first:pt-0 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
      <div>
        <h2 id={id} className="text-2xl font-bold">
          {title}
        </h2>
        {description && <p className="mt-2 text-sm text-ink-3">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default function SettingsTab() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  // The theme applies instantly; saving it to the account makes it follow you to other devices.
  const saveTheme = async (themePreference) => {
    try {
      await updateProfile({ themePreference });
      toast('Theme saved to your account');
    } catch (error) {
      toast(error.message || 'Theme changed here, but it could not be saved to your account.', { tone: 'error' });
    }
  };

  const signOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      navigate('/discover');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <SettingsSection id="settings-theme" title="Appearance" description="Saved to your account, so it follows you when you sign in elsewhere.">
        <div className="max-w-sm">
          <ThemeOptions name="settings-theme" onChange={saveTheme} />
        </div>
      </SettingsSection>

      <SettingsSection id="settings-account" title="Account">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-ink-3">Email</dt>
            <dd className="mt-1 font-medium text-ink">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-3">Username</dt>
            <dd className="mt-1 font-medium text-ink">@{user.username}</dd>
          </div>
        </dl>
        <Button variant="secondary" onClick={signOut} loading={signingOut} className="mt-6">
          <LogOut className="size-4" aria-hidden="true" /> Sign out
        </Button>
      </SettingsSection>
    </div>
  );
}
