import { API_CONFIG, ApiError, apiRequest, simulateNetworkDelay } from '@/api/client';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/authSchemas';
import type { UserProfile } from '@/types';
import {
  DEFAULT_ADMIN_PROFILE,
  DEFAULT_SETTINGS,
  DEFAULT_USER_PROFILE,
  getDemoStore,
  updateDemoStore,
} from './demoStore';

export const authService = {
  async getCurrentUser(): Promise<UserProfile | null> {
    if (!API_CONFIG.useMock) {
      try {
        const session = await apiRequest<{ authenticated: boolean; user: UserProfile | null }>(
          '/auth/session',
        );
        return session.authenticated ? session.user : null;
      } catch {
        return null;
      }
    }
    const store = getDemoStore();
    if (!store.sessionUserId) return simulateNetworkDelay(null, 80);
    return simulateNetworkDelay(store.profiles[store.sessionUserId] || null, 80);
  },

  async login(values: LoginFormValues): Promise<UserProfile> {
    if (!API_CONFIG.useMock) {
      return apiRequest<UserProfile>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: values.email, password: values.password }),
      });
    }

    const emailNormalized = values.email.trim().toLowerCase();
    const store = getDemoStore();
    const matchedProfile = Object.values(store.profiles).find(
      (p) => p.email.toLowerCase() === emailNormalized,
    );

    if (matchedProfile) {
      updateDemoStore((prev) => ({ ...prev, sessionUserId: matchedProfile.id }));
      return simulateNetworkDelay(matchedProfile, 220);
    }

    if (emailNormalized === DEFAULT_ADMIN_PROFILE.email) {
      updateDemoStore((prev) => ({
        ...prev,
        sessionUserId: DEFAULT_ADMIN_PROFILE.id,
        profiles: { ...prev.profiles, [DEFAULT_ADMIN_PROFILE.id]: DEFAULT_ADMIN_PROFILE },
      }));
      return simulateNetworkDelay(DEFAULT_ADMIN_PROFILE, 220);
    }

    // In demo mode, reject unknown emails unless registered or demo credentials used
    if (emailNormalized === 'demo@pathpilot.in') {
      updateDemoStore((prev) => ({ ...prev, sessionUserId: DEFAULT_USER_PROFILE.id }));
      return simulateNetworkDelay(DEFAULT_USER_PROFILE, 220);
    }

    throw new ApiError(
      'No demo account found for that email. Try registering or use the quick demo sign-in options.',
      401,
      'INVALID_CREDENTIALS',
    );
  },

  async loginAsDemoUser(kind: 'user' | 'admin'): Promise<UserProfile> {
    const target = kind === 'admin' ? DEFAULT_ADMIN_PROFILE : DEFAULT_USER_PROFILE;
    updateDemoStore((prev) => ({
      ...prev,
      sessionUserId: target.id,
      profiles: {
        ...prev.profiles,
        [target.id]: prev.profiles[target.id] || target,
      },
      settingsByUser: {
        ...prev.settingsByUser,
        [target.id]: prev.settingsByUser[target.id] || DEFAULT_SETTINGS,
      },
    }));
    return simulateNetworkDelay(getDemoStore().profiles[target.id], 180);
  },

  async register(values: RegisterFormValues): Promise<UserProfile> {
    if (!API_CONFIG.useMock) {
      return apiRequest<UserProfile>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: values.fullName,
          email: values.email,
          password: values.password,
        }),
      });
    }

    const emailNormalized = values.email.trim().toLowerCase();
    const store = getDemoStore();
    const exists = Object.values(store.profiles).some(
      (p) => p.email.toLowerCase() === emailNormalized,
    );
    if (exists) {
      throw new ApiError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
    }

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      fullName: values.fullName.trim(),
      email: emailNormalized,
      headline: 'Exploring verified opportunities across India',
      mode: 'job_seeker',
      role: 'user',
      onboardingCompleted: false,
      highestQualification: 'graduate',
      yearsOfExperience: 0,
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      preferredLocations: ['Maharashtra'],
      preferredSectors: ['Software & Digital Systems'],
      skills: [],
      languages: ['English', 'Hindi'],
      education: [],
      experience: [],
      certifications: [],
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    updateDemoStore((prev) => ({
      ...prev,
      sessionUserId: newUser.id,
      profiles: { ...prev.profiles, [newUser.id]: newUser },
      applicationsByUser: { ...prev.applicationsByUser, [newUser.id]: [] },
      enrolledCourseIdsByUser: { ...prev.enrolledCourseIdsByUser, [newUser.id]: [] },
      notificationsByUser: {
        ...prev.notificationsByUser,
        [newUser.id]: [
          {
            id: `notif-welcome-${Date.now()}`,
            title: 'Welcome to PathPilot',
            body: 'Complete your mode and profile setup to unlock personalized eligibility checks.',
            category: 'system',
            createdAt: new Date().toISOString(),
            read: false,
            actionRoute: '/onboarding',
          },
        ],
      },
      settingsByUser: { ...prev.settingsByUser, [newUser.id]: DEFAULT_SETTINGS },
      adminUsers: [
        ...prev.adminUsers,
        {
          id: newUser.id,
          fullName: newUser.fullName,
          email: newUser.email,
          mode: 'Job Seeker',
          role: 'user',
          state: newUser.state,
          status: 'active',
          joinedAt: new Date().toISOString().slice(0, 10),
        },
      ],
    }));

    return simulateNetworkDelay(newUser, 220);
  },

  async logout(): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest<void>('/auth/logout', { method: 'POST' });
      return;
    }
    updateDemoStore((prev) => ({ ...prev, sessionUserId: null }));
    await simulateNetworkDelay(undefined, 100);
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (!API_CONFIG.useMock) {
      return apiRequest<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    }
    return simulateNetworkDelay(
      {
        message:
          'If an account matches this email, password reset instructions have been queued (Demo simulation).',
      },
      240,
    );
  },

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    if (!API_CONFIG.useMock) {
      return apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
    }
    void newPassword;
    if (token.trim().length < 6) {
      throw new ApiError('Invalid or expired reset code.', 400, 'INVALID_TOKEN');
    }
    return simulateNetworkDelay(
      { message: 'Password updated successfully. You may now sign in.' },
      240,
    );
  },
};
