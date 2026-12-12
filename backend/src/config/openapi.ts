export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'PathPilot API',
    version: '1.0.0',
    description:
      'Backend API for PathPilot — India-wide Career, Opportunity, Government Scheme & Skill Intelligence Platform.',
  },
  servers: [{ url: '/api/v1', description: 'API v1 Base' }],
  components: {
    securitySchemes: {
      cookieAuth: { type: 'apiKey', in: 'cookie', name: 'pp_access_token' },
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/health': {
      get: { summary: 'Health check', responses: { '200': { description: 'OK' } } },
    },
    '/auth/register': {
      post: { summary: 'Register user account (Argon2id + JWT cookies)', responses: { '201': { description: 'Created' } } },
    },
    '/auth/login': {
      post: { summary: 'Login with email & password', responses: { '200': { description: 'Authenticated' } } },
    },
    '/auth/refresh': {
      post: { summary: 'Rotate refresh token with reuse detection', responses: { '200': { description: 'Rotated' } } },
    },
    '/auth/logout': {
      post: { summary: 'Revoke session family and clear cookies', responses: { '204': { description: 'Signed out' } } },
    },
    '/auth/me': {
      get: { summary: 'Get authenticated user profile', security: [{ cookieAuth: [] }], responses: { '200': { description: 'UserProfile' } } },
    },
    '/auth/forgot-password': {
      post: { summary: 'Request password reset token', responses: { '200': { description: 'Queued' } } },
    },
    '/auth/reset-password': {
      post: { summary: 'Consume reset token and update password', responses: { '200': { description: 'Updated' } } },
    },
    '/profile': {
      get: { summary: 'Fetch current profile', responses: { '200': { description: 'UserProfile' } } },
      patch: { summary: 'Update profile, onboarding, education, experience, skills', responses: { '200': { description: 'Updated' } } },
    },
    '/profile/mode': {
      put: { summary: 'Switch active user mode (does not alter RBAC role)', responses: { '200': { description: 'Updated' } } },
    },
    '/resumes/upload': {
      post: { summary: 'Upload PDF/DOC/DOCX resume binary to secure storage', responses: { '201': { description: 'Uploaded' } } },
    },
    '/resumes/current': {
      get: { summary: 'Download current uploaded resume', responses: { '200': { description: 'File stream' } } },
      delete: { summary: 'Delete current uploaded resume', responses: { '204': { description: 'Deleted' } } },
    },
    '/opportunities': {
      get: { summary: 'List & filter opportunities across India', responses: { '200': { description: 'Opportunity[]' } } },
    },
    '/opportunities/{id}': {
      get: { summary: 'Get opportunity detail', responses: { '200': { description: 'Opportunity' } } },
    },
    '/opportunities/{id}/fit': {
      get: { summary: 'Evaluate hard eligibility vs recommendation relevance', responses: { '200': { description: 'Eligibility & Relevance' } } },
    },
    '/opportunities/{id}/report': {
      post: { summary: 'Report misleading or outdated listing', responses: { '201': { description: 'Reported' } } },
    },
    '/applications': {
      get: { summary: 'List user tracked/saved applications', responses: { '200': { description: 'TrackedApplication[]' } } },
    },
    '/applications/save/{opportunityId}': {
      post: { summary: 'Toggle save on an opportunity', responses: { '200': { description: 'Updated list' } } },
    },
    '/applications/{opportunityId}/apply': {
      post: { summary: 'Mark opportunity as applied', responses: { '200': { description: 'Updated list' } } },
    },
    '/applications/{id}': {
      patch: { summary: 'Update application status, notes, and reminders', responses: { '200': { description: 'Updated' } } },
      delete: { summary: 'Delete tracked application', responses: { '200': { description: 'Deleted' } } },
    },
    '/career/pathways': {
      get: { summary: 'List career pathways', responses: { '200': { description: 'CareerPathway[]' } } },
    },
    '/career/recommendations': {
      get: { summary: 'Personalized pathway & skill-gap recommendations', responses: { '200': { description: 'Guidance[]' } } },
    },
    '/schemes': {
      get: { summary: 'List & filter government schemes and scholarships', responses: { '200': { description: 'Scheme[]' } } },
    },
    '/scholarships': {
      get: { summary: 'List scholarship entries', responses: { '200': { description: 'Scholarship[]' } } },
    },
    '/learning/courses': {
      get: { summary: 'List learning courses', responses: { '200': { description: 'LearningCourse[]' } } },
    },
    '/learning/enrollments': {
      get: { summary: 'Get user enrolled learning course IDs', responses: { '200': { description: 'string[]' } } },
    },
    '/learning/enrollments/{courseId}': {
      post: { summary: 'Toggle course enrollment in roadmap', responses: { '200': { description: 'string[]' } } },
    },
    '/notifications': {
      get: { summary: 'List user notifications', responses: { '200': { description: 'Notification[]' } } },
    },
    '/notifications/read-all': {
      post: { summary: 'Mark all notifications read', responses: { '200': { description: 'Notification[]' } } },
    },
    '/settings': {
      get: { summary: 'Get user accessibility, privacy & notification settings', responses: { '200': { description: 'UserSettings' } } },
      put: { summary: 'Update user settings & record consent changes', responses: { '200': { description: 'UserSettings' } } },
    },
    '/taxonomy/industries': {
      get: { summary: 'List all 29 Indian industries and sub-sectors', responses: { '200': { description: 'IndustryOverviewDTO[]' } } },
    },
    '/taxonomy/roles': {
      get: { summary: 'Search and filter standardized job-role taxonomy across 29 industries', responses: { '200': { description: 'JobRoleDefinition[]' } } },
    },
    '/taxonomy/roles/{slugOrId}': {
      get: { summary: 'Get job-role details and matching opportunities', responses: { '200': { description: 'JobRole + Matching Opportunities' } } },
    },
    '/employers': {
      get: { summary: 'Discover employers across MNCs, banks, PSUs, MSMEs, startups and sectors', responses: { '200': { description: 'Employer[]' } } },
    },
    '/employers/{id}': {
      get: { summary: 'Get employer profile and active opportunities', responses: { '200': { description: 'Employer + Opportunities' } } },
    },
    '/admin/snapshot': {
      get: { summary: 'Admin dashboard snapshot (admin RBAC required)', responses: { '200': { description: 'AdminSnapshot' } } },
    },
  },
};
