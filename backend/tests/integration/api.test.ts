import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { MemoryRepository } from '../../src/modules/store/memoryRepository.js';
import { hashPassword } from '../../src/utils/crypto.js';

async function setupTestApp() {
  const repo = new MemoryRepository();
  const adminHash = await hashPassword('AdminPass@2026');
  await repo.createUser({
    email: 'admin@pathpilot.in',
    passwordHash: adminHash,
    fullName: 'Platform Admin',
    role: 'admin',
  });
  const app = createApp(repo);
  return { app, repo };
}

describe('PathPilot API Integration Suite', () => {
  it('supports registration, login, me, refresh rotation, reuse detection, and logout', async () => {
    const { app } = await setupTestApp();
    const agent = request.agent(app);

    // 1. Reject unauthenticated protected access, while /auth/session returns clean 200 false
    const sessionAnon = await agent.get('/api/v1/auth/session');
    expect(sessionAnon.status).toBe(200);
    expect(sessionAnon.body.authenticated).toBe(false);
    expect(sessionAnon.body.user).toBeNull();

    const unauth = await agent.get('/api/v1/auth/me');
    expect(unauth.status).toBe(401);

    // 2. Reject invalid registration payload
    const badReg = await agent.post('/api/v1/auth/register').send({
      fullName: 'A',
      email: 'not-an-email',
      password: 'weak',
    });
    expect(badReg.status).toBe(400);

    // 3. Register valid user (must receive role=user, never admin)
    const reg = await agent.post('/api/v1/auth/register').send({
      fullName: 'Priya Nair',
      email: 'priya@example.in',
      password: 'Password@123',
      role: 'admin', // Attempted escalation must be ignored
    });
    expect(reg.status).toBe(201);
    expect(reg.body.role).toBe('user');
    expect(reg.body.email).toBe('priya@example.in');

    // Capture first refresh cookie to test reuse detection later
    const initialCookies = reg.headers['set-cookie'] as unknown as string[];
    const firstRefreshCookie = initialCookies.find((c) => c.startsWith('pp_refresh_token='))!;
    expect(firstRefreshCookie).toBeDefined();

    // 4. Duplicate registration rejected
    const dupReg = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Priya Nair',
      email: 'priya@example.in',
      password: 'Password@123',
    });
    expect(dupReg.status).toBe(409);

    // 5. Refresh rotation issues new tokens
    const rotated = await agent.post('/api/v1/auth/refresh');
    expect(rotated.status).toBe(200);
    expect(rotated.body.authenticated).toBe(true);

    // 6. Presenting old rotated refresh token triggers reuse detection & revokes session family
    const reuseAttempt = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [firstRefreshCookie]);
    expect(reuseAttempt.status).toBe(401);
    expect(reuseAttempt.body.code).toBe('TOKEN_REUSE_DETECTED');

    // Family is now revoked so subsequent refresh with the rotated cookie also fails
    const postReuseRefresh = await agent.post('/api/v1/auth/refresh');
    expect(postReuseRefresh.status).toBe(401);

    // 7. Re-login and logout cleanly
    const login = await agent.post('/api/v1/auth/login').send({
      email: 'priya@example.in',
      password: 'Password@123',
    });
    expect(login.status).toBe(200);
    const me = await agent.get('/api/v1/auth/me');
    expect(me.status).toBe(200);
    const logout = await agent.post('/api/v1/auth/logout');
    expect(logout.status).toBe(204);
  });

  it('persists profile, mode switches, opportunities filtering, applications, and prevents cross-user access', async () => {
    const { app } = await setupTestApp();
    const userA = request.agent(app);
    const userB = request.agent(app);

    await userA.post('/api/v1/auth/register').send({
      fullName: 'User One',
      email: 'u1@example.in',
      password: 'Password@123',
    });
    await userB.post('/api/v1/auth/register').send({
      fullName: 'User Two',
      email: 'u2@example.in',
      password: 'Password@123',
    });

    // Mode switch & profile update
    const modeRes = await userA.put('/api/v1/profile/mode').send({ mode: 'career_returner' });
    expect(modeRes.status).toBe(200);
    expect(modeRes.body.mode).toBe('career_returner');
    expect(modeRes.body.role).toBe('user');

    const profRes = await userA.patch('/api/v1/profile').send({
      skills: ['Data Analysis', 'Excel & MIS Reporting'],
      state: 'Maharashtra',
      yearsOfExperience: 3,
      onboardingCompleted: true,
    });
    expect(profRes.status).toBe(200);
    expect(profRes.body.onboardingCompleted).toBe(true);
    expect(profRes.body.skills).toContain('Data Analysis');

    // Opportunity filters & eligibility fit
    const oppList = await userA.get('/api/v1/opportunities?state=Maharashtra&category=contract');
    expect(oppList.status).toBe(200);
    expect(oppList.body.length).toBeGreaterThanOrEqual(1);
    const oppId = oppList.body[0].id as string;

    const fitRes = await userA.get(`/api/v1/opportunities/${oppId}/fit`);
    expect(fitRes.status).toBe(200);
    expect(fitRes.body.isEligible).toBe(true);

    // Save, update notes, and verify User B cannot modify User A's application
    const saved = await userA.post(`/api/v1/applications/save/${oppId}`);
    expect(saved.status).toBe(200);
    expect(saved.body.saved).toBe(true);
    const appId = saved.body.items[0].id as string;

    const updated = await userA.patch(`/api/v1/applications/${appId}`).send({
      status: 'preparing',
      notes: 'Preparing MIS sample',
    });
    expect(updated.status).toBe(200);
    expect(updated.body[0].status).toBe('preparing');

    const crossUserPatch = await userB.patch(`/api/v1/applications/${appId}`).send({
      status: 'closed',
      notes: 'Unauthorized',
    });
    expect(crossUserPatch.status).toBe(404);

    const crossUserDelete = await userB.delete(`/api/v1/applications/${appId}`);
    expect(crossUserDelete.status).toBe(404);

    // Career, Schemes, Learning, Notifications, Settings
    const recs = await userA.get('/api/v1/career/recommendations');
    expect(recs.status).toBe(200);
    expect(recs.body.length).toBeGreaterThan(0);

    const schemes = await userA.get('/api/v1/schemes?level=Central');
    expect(schemes.status).toBe(200);

    const enroll = await userA.post('/api/v1/learning/enrollments/crs-002');
    expect(enroll.status).toBe(200);
    expect(enroll.body).toContain('crs-002');

    const notifs = await userA.post('/api/v1/notifications/read-all');
    expect(notifs.status).toBe(200);
    expect(notifs.body.every((n: { read: boolean }) => n.read)).toBe(true);

    // Resume upload validation & storage
    const badResume = await userA
      .post('/api/v1/resumes/upload')
      .attach('file', Buffer.from('plain text'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });
    expect(badResume.status).toBe(400);

    const goodResume = await userA
      .post('/api/v1/resumes/upload')
      .attach('file', Buffer.from('%PDF-1.4 sample'), {
        filename: 'priya_resume.pdf',
        contentType: 'application/pdf',
      });
    expect(goodResume.status).toBe(201);
    expect(goodResume.body.fileName).toBe('priya_resume.pdf');

    const dl = await userA.get('/api/v1/resumes/current');
    expect(dl.status).toBe(200);
    const del = await userA.delete('/api/v1/resumes/current');
    expect(del.status).toBe(204);
  });

  it('enforces backend RBAC on administrative endpoints', async () => {
    const { app } = await setupTestApp();
    const userAgent = request.agent(app);
    const adminAgent = request.agent(app);

    await userAgent.post('/api/v1/auth/register').send({
      fullName: 'Standard User',
      email: 'std@example.in',
      password: 'Password@123',
    });

    // Standard user must receive 403 on all admin routes
    const denied = await userAgent.get('/api/v1/admin/snapshot');
    expect(denied.status).toBe(403);

    // Admin login succeeds and accesses admin operations
    const adminLogin = await adminAgent.post('/api/v1/auth/login').send({
      email: 'admin@pathpilot.in',
      password: 'AdminPass@2026',
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.role).toBe('admin');

    const snap = await adminAgent.get('/api/v1/admin/snapshot');
    expect(snap.status).toBe(200);
    expect(snap.body.opportunities.length).toBeGreaterThan(0);

    const createdOpp = await adminAgent.post('/api/v1/admin/opportunities').send({
      title: 'Solar Pump Field Technician (Backend Test)',
      organization: 'AgriPower Corp',
      category: 'full_time',
      sector: 'Renewable Energy & Climate',
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      workMode: 'field',
      compensationLabel: '₹22,000 / month',
      deadline: '2027-03-01',
      sourceName: 'Admin Integration Test',
      summary: 'Integration test listing for backend verification.',
    });
    expect(createdOpp.status).toBe(201);
  });

  it('exposes all 29 Indian industries, normalized job-role taxonomy, and employer discovery', async () => {
    const app = createApp(new MemoryRepository());
    const client = request(app);

    const indRes = await client.get('/api/v1/taxonomy/industries');
    expect(indRes.status).toBe(200);
    expect(indRes.body).toHaveLength(29);
    expect(indRes.body[0].subSectors.length).toBeGreaterThan(3);

    const rolesRes = await client.get('/api/v1/taxonomy/roles');
    expect(rolesRes.status).toBe(200);
    expect(rolesRes.body.length).toBeGreaterThanOrEqual(80);

    const bankingRoles = await client.get('/api/v1/taxonomy/roles?industry=Banking');
    expect(bankingRoles.status).toBe(200);
    expect(bankingRoles.body.some((r: { standardTitle: string }) => r.standardTitle === 'Probationary Officer')).toBe(
      true,
    );

    const roleDetail = await client.get('/api/v1/taxonomy/roles/software-engineer');
    expect(roleDetail.status).toBe(200);
    expect(roleDetail.body.role.technicalSkills.length).toBeGreaterThan(0);

    const empRes = await client.get('/api/v1/employers?orgType=Multinational');
    expect(empRes.status).toBe(200);
    expect(empRes.body.length).toBeGreaterThan(0);

    const oppFilterRes = await client.get('/api/v1/opportunities?orgType=Multinational');
    expect(oppFilterRes.status).toBe(200);
    expect(oppFilterRes.body.length).toBeGreaterThan(0);
  });
});
