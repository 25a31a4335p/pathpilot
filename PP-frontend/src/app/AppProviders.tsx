import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { applicationService } from '@/services/applicationService';
import { authService } from '@/services/authService';
import { DEFAULT_SETTINGS } from '@/services/demoStore';
import { profileService } from '@/services/profileService';
import type {
  Opportunity,
  PlatformNotification,
  TrackedApplication,
  UserMode,
  UserProfile,
  UserSettings,
} from '@/types';

interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface AppContextValue {
  user: UserProfile | null;
  isLoadingSession: boolean;
  applications: TrackedApplication[];
  notifications: PlatformNotification[];
  settings: UserSettings;
  unreadNotificationsCount: number;
  setSessionUser: (user: UserProfile | null) => void;
  refreshUserData: (userId: string) => Promise<void>;
  switchMode: (mode: UserMode) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<UserProfile>;
  toggleSaveOpportunity: (opportunity: Opportunity) => Promise<boolean>;
  markApplied: (opportunity: Opportunity) => Promise<void>;
  refreshApplications: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  updateSettings: (next: UserSettings) => Promise<void>;
  logout: () => Promise<void>;
  pushToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [applications, setApplications] = useState<TrackedApplication[]>([]);
  const [notifications, setNotifications] = useState<PlatformNotification[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const didManuallyAuthRef = useRef(false);

  const pushToast = useCallback((message: string, tone: 'success' | 'info' | 'error' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshUserData = useCallback(async (userId: string) => {
    try {
      const [apps, notifs, userSettings] = await Promise.all([
        applicationService.listApplications(userId),
        profileService.listNotifications(userId),
        profileService.getSettings(userId),
      ]);
      setApplications(apps);
      setNotifications(notifs);
      setSettings(userSettings);
    } catch {
      // Keep session intact if ancillary data fails temporarily
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    authService
      .getCurrentUser()
      .then(async (currentUser) => {
        if (!mounted || didManuallyAuthRef.current) return;
        setUser(currentUser);
        if (currentUser) {
          await refreshUserData(currentUser.id);
        }
      })
      .finally(() => {
        if (mounted) setIsLoadingSession(false);
      });
    return () => {
      mounted = false;
    };
  }, [refreshUserData]);

  // Apply accessibility classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('a11y-large-text', settings.accessibility.largeText);
    root.classList.toggle('a11y-high-contrast', settings.accessibility.highContrast);
    root.classList.toggle('a11y-reduced-motion', settings.accessibility.reducedMotion);
  }, [settings.accessibility]);

  const setSessionUser = useCallback(
    (nextUser: UserProfile | null) => {
      didManuallyAuthRef.current = true;
      setUser(nextUser);
      if (nextUser) {
        void refreshUserData(nextUser.id);
      } else {
        setApplications([]);
        setNotifications([]);
        setSettings(DEFAULT_SETTINGS);
      }
    },
    [refreshUserData],
  );

  const switchMode = useCallback(
    async (mode: UserMode) => {
      if (!user) return;
      const updated = await profileService.switchUserMode(user.id, mode);
      setUser(updated);
      pushToast(`Switched workspace mode to ${mode.replace('_', ' ')}`, 'success');
    },
    [user, pushToast],
  );

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) throw new Error('Not signed in');
      const updated = await profileService.updateProfile(user.id, patch);
      setUser(updated);
      return updated;
    },
    [user],
  );

  const toggleSaveOpportunity = useCallback(
    async (opportunity: Opportunity) => {
      if (!user) {
        pushToast('Sign in to save opportunities to your tracker.', 'info');
        return false;
      }
      const res = await applicationService.toggleSaveOpportunity(user.id, opportunity);
      setApplications(res.items);
      pushToast(
        res.saved ? 'Opportunity saved to Applications.' : 'Removed from saved opportunities.',
        'success',
      );
      return res.saved;
    },
    [user, pushToast],
  );

  const markApplied = useCallback(
    async (opportunity: Opportunity) => {
      if (!user) return;
      const next = await applicationService.markAppliedOrCreate(user.id, opportunity);
      setApplications(next);
      pushToast('Marked as Applied in your tracker.', 'success');
    },
    [user, pushToast],
  );

  const refreshApplications = useCallback(async () => {
    if (!user) return;
    const apps = await applicationService.listApplications(user.id);
    setApplications(apps);
  }, [user]);

  const markAllNotificationsRead = useCallback(async () => {
    if (!user) return;
    const next = await profileService.markAllNotificationsRead(user.id);
    setNotifications(next);
    pushToast('All notifications marked as read.', 'info');
  }, [user, pushToast]);

  const updateSettings = useCallback(
    async (next: UserSettings) => {
      if (!user) return;
      const saved = await profileService.updateSettings(user.id, next);
      setSettings(saved);
      pushToast('Preferences saved.', 'success');
    },
    [user, pushToast],
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setSessionUser(null);
    pushToast('Signed out safely.', 'info');
  }, [setSessionUser, pushToast]);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        user,
        isLoadingSession,
        applications,
        notifications,
        settings,
        unreadNotificationsCount,
        setSessionUser,
        refreshUserData,
        switchMode,
        updateProfile,
        toggleSaveOpportunity,
        markApplied,
        refreshApplications,
        markAllNotificationsRead,
        updateSettings,
        logout,
        pushToast,
      }}
    >
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm font-medium shadow-elevated transition ${
              t.tone === 'error'
                ? 'border-orange-600/30 bg-orange-100 text-orange-700'
                : t.tone === 'success'
                  ? 'border-teal-700/30 bg-cream-50 text-charcoal-900'
                  : 'border-cream-300 bg-plum-900 text-cream-50'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProviders');
  return ctx;
}
