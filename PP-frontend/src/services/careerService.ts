import { API_CONFIG, apiRequest, simulateNetworkDelay } from '@/api/client';
import { MOCK_CAREER_PATHWAYS, MOCK_COURSES, MOCK_SCHEMES } from '@/data';
import type { CareerPathway, LearningCourse, SchemeOrScholarship } from '@/types';
import { getDemoStore, updateDemoStore } from './demoStore';

export const careerService = {
  async listCareerPathways(): Promise<CareerPathway[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<CareerPathway[]>('/career/pathways');
    }
    return simulateNetworkDelay(MOCK_CAREER_PATHWAYS, 120);
  },

  async listSchemes(): Promise<SchemeOrScholarship[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<SchemeOrScholarship[]>('/schemes');
    }
    return simulateNetworkDelay(MOCK_SCHEMES, 120);
  },

  async listLearningCourses(): Promise<LearningCourse[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<LearningCourse[]>('/learning/courses');
    }
    return simulateNetworkDelay(MOCK_COURSES, 120);
  },

  async getEnrolledCourseIds(userId: string): Promise<string[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<string[]>('/learning/enrollments');
    }
    return simulateNetworkDelay(getDemoStore().enrolledCourseIdsByUser[userId] || [], 80);
  },

  async toggleCourseEnrollment(userId: string, courseId: string): Promise<string[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<string[]>(`/learning/enrollments/${courseId}`, { method: 'POST' });
    }
    const updated = updateDemoStore((prev) => {
      const current = prev.enrolledCourseIdsByUser[userId] || [];
      const next = current.includes(courseId)
        ? current.filter((id) => id !== courseId)
        : [...current, courseId];
      return {
        ...prev,
        enrolledCourseIdsByUser: {
          ...prev.enrolledCourseIdsByUser,
          [userId]: next,
        },
      };
    });
    return simulateNetworkDelay(updated.enrolledCourseIdsByUser[userId] || [], 120);
  },
};
