import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Shield, CheckCircle2, Wifi, Bell, LogOut, Palette } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import ThemeSwitcher from '../components/ThemeSwitcher';
import { getErrorMessage } from '../services/api';
import { formatDate, getInitials } from '../utils/taskHelpers';

export default function SettingsPage() {
  const { user, updateProfile, logout } = useAuth();
  const { stats, socketConnected } = useTasks();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [overdueAlerts, setOverdueAlerts] = useState(user?.preferences?.overdueAlerts ?? true);
  const [dueTodayAlerts, setDueTodayAlerts] = useState(user?.preferences?.dueTodayAlerts ?? true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword && !currentPassword) {
      setError('Enter your current password to set a new password.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        preferences: {
          overdueAlerts,
          dueTodayAlerts,
        },
      };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      await updateProfile(payload);
      setCurrentPassword('');
      setNewPassword('');
      showToast('Settings saved successfully');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update settings'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1
          className="font-display text-2xl font-extrabold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Manage your profile, appearance theme, notification alerts, and security.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile & Theme Summary Card */}
        <div className="space-y-5">
          <div className="tf-card space-y-4 rounded-2xl p-6">
            <div className="flex flex-col items-center text-center">
              <div
                className="flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-extrabold text-white shadow-md"
                style={{
                  background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                }}
              >
                {getInitials(user?.name)}
              </div>
              <h2
                className="font-display mt-4 text-lg font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {user?.name}
              </h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {user?.email}
              </p>
              <span
                className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold capitalize"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent-primary) 14%, transparent)',
                  color: 'var(--accent-primary)',
                }}
              >
                <Shield className="h-3.5 w-3.5" />
                {user?.role || 'user'} account
              </span>
            </div>

            <div
              className="space-y-3 border-t pt-4 text-xs"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <div className="flex items-center justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>Member since</span>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {formatDate(user?.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>Tasks tracked</span>
                <span className="font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {stats.total}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>Real-time sync</span>
                <span
                  className="inline-flex items-center gap-1 font-semibold"
                  style={{ color: socketConnected ? '#32B889' : 'var(--text-secondary)' }}
                >
                  <Wifi className="h-3.5 w-3.5" />
                  {socketConnected ? 'Connected' : 'REST Mode'}
                </span>
              </div>
            </div>
          </div>

          {/* Theme Appearance Card */}
          <div className="tf-card space-y-3 rounded-2xl p-5">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
              <h3
                className="font-display text-sm font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Appearance Theme
              </h3>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Switch between Light, Dark, or follow your OS preference.
            </p>
            <ThemeSwitcher />
          </div>
        </div>

        {/* Account, Notifications & Security Form */}
        <form onSubmit={handleSave} className="tf-card space-y-6 rounded-2xl p-6 lg:col-span-2">
          <div>
            <h3
              className="font-display text-base font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Account Details
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Your identity and workspace preferences.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl px-4 py-3 text-sm font-medium"
              style={{
                backgroundColor: 'rgba(240, 107, 120, 0.12)',
                border: '1px solid rgba(240, 107, 120, 0.35)',
                color: '#F06B78',
              }}
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-name"
                className="mb-1.5 block text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: 'var(--text-secondary)' }}
                />
                <input
                  id="settings-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="tf-input w-full rounded-xl py-2.5 pr-4 pl-10 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="settings-email"
                className="mb-1.5 block text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Email Address
              </label>
              <input
                id="settings-email"
                type="email"
                value={user?.email || ''}
                disabled
                className="tf-input w-full cursor-not-allowed rounded-xl px-3.5 py-2.5 text-sm opacity-65"
              />
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="border-t pt-5" style={{ borderColor: 'var(--border-color)' }}>
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
              <h4
                className="font-display text-sm font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Notification Preferences
              </h4>
            </div>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Control which deadline alerts appear in the top notification bell.
            </p>

            <div className="mt-3.5 space-y-3">
              <label
                className="flex cursor-pointer items-center justify-between rounded-xl p-3"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Overdue task alerts
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Highlight tasks past their scheduled due date
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={overdueAlerts}
                  onChange={(e) => setOverdueAlerts(e.target.checked)}
                  className="h-4.5 w-4.5 rounded accent-[var(--accent-primary)]"
                />
              </label>

              <label
                className="flex cursor-pointer items-center justify-between rounded-xl p-3"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Due-today reminders
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Show tasks scheduled for today in your alert tray
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={dueTodayAlerts}
                  onChange={(e) => setDueTodayAlerts(e.target.checked)}
                  className="h-4.5 w-4.5 rounded accent-[var(--accent-primary)]"
                />
              </label>
            </div>
          </div>

          {/* Password Change */}
          <div className="border-t pt-5" style={{ borderColor: 'var(--border-color)' }}>
            <h4
              className="font-display text-sm font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Change Password (Optional)
            </h4>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Leave blank to keep your current password.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settings-current-pw"
                  className="mb-1.5 block text-xs font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Current Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    id="settings-current-pw"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="tf-input w-full rounded-xl py-2.5 pr-4 pl-10 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="settings-new-pw"
                  className="mb-1.5 block text-xs font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  New Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    id="settings-new-pw"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="tf-input w-full rounded-xl py-2.5 pr-4 pl-10 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#F06B78] transition-colors hover:bg-[#F06B78]/10"
              style={{ border: '1px solid rgba(240, 107, 120, 0.35)' }}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>

            <button
              type="submit"
              disabled={saving}
              className="tf-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
