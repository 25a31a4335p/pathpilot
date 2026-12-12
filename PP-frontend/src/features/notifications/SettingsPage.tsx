import { Link } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { PageHeader } from '@/components/common/PageHeader';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { USER_MODE_LIST } from '@/data';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { AccessibilityPreferences, UserMode } from '@/types';

export function SettingsPage() {
  useDocumentTitle('Settings & Preferences');
  const { user, settings, switchMode, updateSettings, logout } = useApp();

  if (!user) return null;

  const toggleAccessibility = (key: keyof Omit<AccessibilityPreferences, 'preferredLanguage'>) => {
    void updateSettings({
      ...settings,
      accessibility: {
        ...settings.accessibility,
        [key]: !settings.accessibility[key],
      },
    });
  };

  const togglePrivacy = (key: keyof typeof settings.privacy) => {
    void updateSettings({
      ...settings,
      privacy: {
        ...settings.privacy,
        [key]: !settings.privacy[key],
      },
    });
  };

  const toggleNotificationPref = (key: keyof typeof settings.notifications) => {
    void updateSettings({
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    });
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Account & Governance"
        title="Settings & Preferences"
        description="Manage your active user mode, accessibility settings, privacy controls, and notification channels."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* User Mode Management */}
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-charcoal-900">User Mode Management</h2>
              <p className="text-xs text-charcoal-600">
                Switch your primary experience anytime without altering account permissions.
              </p>
            </div>
            <Badge tone="plum">Personalization</Badge>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {USER_MODE_LIST.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => void switchMode(mode.id as UserMode)}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                  user.mode === mode.id
                    ? 'border-plum-800 bg-plum-100 font-semibold text-plum-900'
                    : 'border-cream-300 bg-cream-50 text-charcoal-700 hover:bg-cream-200'
                }`}
              >
                <div>{mode.label}</div>
                <div className="mt-0.5 text-[11px] font-normal text-charcoal-600">
                  {mode.tagline}
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Accessibility Preferences */}
        <Card padding="lg" className="space-y-4">
          <h2 className="text-lg font-semibold text-charcoal-900">Accessibility Preferences</h2>
          <div className="space-y-3 text-sm">
            {[
              {
                key: 'largeText' as const,
                label: 'Larger base text size',
                desc: 'Increases root typography scale across all dashboards and forms.',
              },
              {
                key: 'highContrast' as const,
                label: 'High-contrast surface borders',
                desc: 'Sharpens card borders and deepens secondary ink contrast.',
              },
              {
                key: 'reducedMotion' as const,
                label: 'Reduce motion & transitions',
                desc: 'Disables hover lifts and animated skeleton transitions.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-3 rounded-xl border border-cream-200 bg-cream-100 p-3 cursor-pointer"
              >
                <div>
                  <p className="font-medium text-charcoal-900">{item.label}</p>
                  <p className="text-xs text-charcoal-600">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.accessibility[item.key]}
                  onChange={() => toggleAccessibility(item.key)}
                  className="mt-1 h-4 w-4 accent-plum-800"
                />
              </label>
            ))}

            <div className="pt-1">
              <label htmlFor="pref-lang" className="mb-1 block text-xs font-medium text-charcoal-700">
                Preferred interface language (Backend localization ready)
              </label>
              <Select
                id="pref-lang"
                value={settings.accessibility.preferredLanguage}
                onChange={(e) =>
                  void updateSettings({
                    ...settings,
                    accessibility: {
                      ...settings.accessibility,
                      preferredLanguage: e.target.value as AccessibilityPreferences['preferredLanguage'],
                    },
                  })
                }
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="mr">मराठी (Marathi)</option>
                <option value="bn">বাংলা (Bengali)</option>
              </Select>
            </div>
          </div>
        </Card>

        {/* Privacy Settings */}
        <Card padding="lg" className="space-y-4">
          <h2 className="text-lg font-semibold text-charcoal-900">Privacy & Data Controls</h2>
          <div className="space-y-3 text-sm">
            {[
              {
                key: 'profileDiscoverable' as const,
                label: 'Allow verified employers to view summary profile',
                desc: 'Only shares headline, skills, and city — never phone or email without consent.',
              },
              {
                key: 'showSavedActivityInInsights' as const,
                label: 'Use saved items to refine skill-gap insights',
                desc: 'Improves relevance scoring based on roles you bookmark.',
              },
              {
                key: 'allowModeBasedRecommendations' as const,
                label: 'Mode-personalized dashboard ranking',
                desc: 'Prioritize categories aligned with your active user mode.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-3 rounded-xl border border-cream-200 bg-cream-100 p-3 cursor-pointer"
              >
                <div>
                  <p className="font-medium text-charcoal-900">{item.label}</p>
                  <p className="text-xs text-charcoal-600">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.privacy[item.key]}
                  onChange={() => togglePrivacy(item.key)}
                  className="mt-1 h-4 w-4 accent-plum-800"
                />
              </label>
            ))}
          </div>
        </Card>

        {/* Notification & Security Settings */}
        <Card padding="lg" className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-charcoal-900">Notification Preferences</h2>
            <div className="mt-3 space-y-2.5 text-sm">
              {[
                { key: 'deadlineReminders' as const, label: 'Application deadline reminders' },
                { key: 'eligibilityAlerts' as const, label: 'New high-eligibility opportunity alerts' },
                { key: 'schemeUpdates' as const, label: 'Scheme & scholarship window updates' },
                { key: 'weeklyDigest' as const, label: 'Weekly career intelligence digest' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-100 px-3 py-2.5 cursor-pointer"
                >
                  <span className="font-medium text-charcoal-900">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={settings.notifications[item.key]}
                    onChange={() => toggleNotificationPref(item.key)}
                    className="h-4 w-4 accent-plum-800"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-cream-200 pt-4">
            <h2 className="text-base font-semibold text-charcoal-900">Account & Security</h2>
            <p className="mt-1 text-xs text-charcoal-600">
              Signed in as <strong>{user.email}</strong> (Account Role: {user.role.toUpperCase()}).
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <Link to="/forgot-password">
                <Button variant="outline" size="sm">
                  Reset Password
                </Button>
              </Link>
              <Button variant="danger" size="sm" onClick={() => void logout()}>
                Sign Out
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
