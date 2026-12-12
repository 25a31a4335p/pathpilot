import { API_CONFIG, apiRequest, simulateNetworkDelay } from '@/api/client';
import type { PlatformNotification, UserMode, UserProfile, UserSettings } from '@/types';
import { USER_MODE_LABELS } from '@/utils/format';
import { DEFAULT_SETTINGS, getDemoStore, updateDemoStore } from './demoStore';

export const profileService = {
  async updateProfile(userId: string, patch: Partial<UserProfile>): Promise<UserProfile> {
    if (!API_CONFIG.useMock) {
      return apiRequest<UserProfile>('/profile', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    }

    const updated = updateDemoStore((prev) => {
      const existing = prev.profiles[userId];
      if (!existing) return prev;
      const merged: UserProfile = {
        ...existing,
        ...patch,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        profiles: { ...prev.profiles, [userId]: merged },
        adminUsers: prev.adminUsers.map((u) =>
          u.id === userId
            ? {
                ...u,
                fullName: merged.fullName,
                mode: USER_MODE_LABELS[merged.mode],
                state: merged.state,
              }
            : u,
        ),
      };
    });

    return simulateNetworkDelay(updated.profiles[userId], 150);
  },

  async switchUserMode(userId: string, mode: UserMode): Promise<UserProfile> {
    if (!API_CONFIG.useMock) {
      return apiRequest<UserProfile>('/profile/mode', {
        method: 'PUT',
        body: JSON.stringify({ mode }),
      });
    }
    return this.updateProfile(userId, { mode });
  },

  async uploadResume(
    userId: string,
    file: File,
  ): Promise<{ fileName: string; uploadedAt: string }> {
    if (!API_CONFIG.useMock) {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiRequest<{ fileName: string; uploadedAt: string }>('/resumes/upload', {
        method: 'POST',
        body: formData,
      });
      return res;
    }
    const uploadedAt = new Date().toISOString().slice(0, 10);
    await this.updateProfile(userId, {
      resumeFileName: file.name,
      resumeUpdatedAt: uploadedAt,
    });
    return { fileName: file.name, uploadedAt };
  },

  async deleteResume(userId: string): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest<void>('/resumes/current', { method: 'DELETE' });
      return;
    }
    await this.updateProfile(userId, {
      resumeFileName: undefined,
      resumeUpdatedAt: undefined,
    });
  },

  async listNotifications(userId: string): Promise<PlatformNotification[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<PlatformNotification[]>('/notifications');
    }
    return simulateNetworkDelay(getDemoStore().notificationsByUser[userId] || [], 90);
  },

  async markAllNotificationsRead(userId: string): Promise<PlatformNotification[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<PlatformNotification[]>('/notifications/read-all', { method: 'POST' });
    }
    const updated = updateDemoStore((prev) => ({
      ...prev,
      notificationsByUser: {
        ...prev.notificationsByUser,
        [userId]: (prev.notificationsByUser[userId] || []).map((n) => ({ ...n, read: true })),
      },
    }));
    return simulateNetworkDelay(updated.notificationsByUser[userId] || [], 100);
  },

  async getSettings(userId: string): Promise<UserSettings> {
    if (!API_CONFIG.useMock) {
      return apiRequest<UserSettings>('/settings');
    }
    return simulateNetworkDelay(
      getDemoStore().settingsByUser[userId] || DEFAULT_SETTINGS,
      80,
    );
  },

  async updateSettings(userId: string, next: UserSettings): Promise<UserSettings> {
    if (!API_CONFIG.useMock) {
      return apiRequest<UserSettings>('/settings', {
        method: 'PUT',
        body: JSON.stringify(next),
      });
    }
    updateDemoStore((prev) => ({
      ...prev,
      settingsByUser: { ...prev.settingsByUser, [userId]: next },
    }));
    return simulateNetworkDelay(next, 120);
  },
};
