import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { AuthService } from '../src/modules/auth/auth.service';
import { JwtService } from '@nestjs/jwt';

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should reject logout without a token', () => {
    return request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .expect(401);
  });

  it('should log in, log out, and reject subsequent requests with the same token', async () => {
    // 1. Login with valid credentials
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Secure@123',
      })
      .expect(200);

    const token = loginRes.body.accessToken;
    expect(token).toBeDefined();

    // 2. Logout with the valid token
    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    // 3. Trying to logout again (or hit any protected endpoint) with the same token should fail
    const secondLogoutRes = await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);

    expect(secondLogoutRes.body.message).toContain('Token has been revoked');
  });

  it('should reject login with invalid credentials and fail gracefully', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'WrongPassword123',
      })
      .expect(401);
  });

  it('should run through the complete forgot-password and reset-password flow', async () => {
    // 1. Request password reset
    const forgotRes = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'admin@test.com' })
      .expect(200);

    expect(forgotRes.body.message).toBeDefined();

    // Fetch the token directly from the injected AuthService resetTokens array
    const authService = app.get(AuthService);
    const resetTokenEntry = (authService as any).resetTokens[0];
    expect(resetTokenEntry).toBeDefined();
    const token = resetTokenEntry.token;

    // 2. Try to reset with invalid password strength
    await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({
        token,
        password: 'simple', // too short, no uppercase/digits/special
      })
      .expect(400);

    // 3. Reset password successfully
    await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({
        token,
        password: 'NewSecurePassword@123',
      })
      .expect(200);

    // 4. Old password should fail login now
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Secure@123',
      })
      .expect(401);

    // 5. New password should succeed
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'NewSecurePassword@123',
      })
      .expect(200);

    expect(loginRes.body.accessToken).toBeDefined();
  });

  it('should verify refresh token rotation, reuse detection, and session timeouts', async () => {
    const authService = app.get(AuthService);

    // 1. Log in to get session
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Secure@123',
      })
      .expect(200);

    const initialAccessToken = loginRes.body.accessToken;
    const initialRefreshToken = loginRes.body.refreshToken;
    expect(initialAccessToken).toBeDefined();
    expect(initialRefreshToken).toBeDefined();

    // Verify access token works
    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${initialAccessToken}`)
      .expect(200);

    // Login again to get a fresh session for refresh tests
    const secondLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Secure@123',
      })
      .expect(200);

    const accessToken1 = secondLoginRes.body.accessToken;
    const refreshToken1 = secondLoginRes.body.refreshToken;

    // 2. Rotate refresh token successfully
    const refreshRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refreshToken1 })
      .expect(200);

    const accessToken2 = refreshRes.body.accessToken;
    const refreshToken2 = refreshRes.body.refreshToken;
    expect(accessToken2).toBeDefined();
    expect(refreshToken2).toBeDefined();
    expect(refreshToken2).not.toBe(refreshToken1);

    // 3. Reuse detection: using the first refresh token (refreshToken1) again should fail and terminate session
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refreshToken1 })
      .expect(401);

    // Verify session was terminated (accessToken2 should no longer work)
    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken2}`)
      .expect(401);

    // 4. Test Idle Timeout
    const thirdLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Secure@123',
      })
      .expect(200);

    const accessToken3 = thirdLoginRes.body.accessToken;
    const decoded: any = app.get(JwtService).decode(accessToken3);
    expect(decoded.sid).toBeDefined();

    // Fast-forward lastActiveAt by 31 minutes
    const session = (authService as any).sessions.get(decoded.sid);
    expect(session).toBeDefined();
    session.lastActiveAt = Date.now() - 31 * 60 * 1000;

    // Accessing with this session should fail due to idle timeout
    const idleRes = await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken3}`)
      .expect(401);
    expect(idleRes.body.message).toContain('inactivity');

    // 5. Test Max Duration Timeout
    const fourthLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Secure@123',
      })
      .expect(200);

    const accessToken4 = fourthLoginRes.body.accessToken;
    const decoded4: any = app.get(JwtService).decode(accessToken4);
    const session4 = (authService as any).sessions.get(decoded4.sid);
    expect(session4).toBeDefined();

    // Fast-forward createdAt by 13 hours
    session4.createdAt = Date.now() - 13 * 60 * 60 * 1000;

    // Accessing with this session should fail due to maximum duration reached
    const maxRes = await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken4}`)
      .expect(401);
    expect(maxRes.body.message).toContain('maximum duration');
  });

  it('should enforce role-based access control (RBAC) on protected endpoints', async () => {
    // 1. Login as a non-privileged user (viewer@test.com)
    const viewerLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'viewer@test.com',
        password: 'Secure@123',
      })
      .expect(200);

    const viewerToken = viewerLoginRes.body.accessToken;
    expect(viewerToken).toBeDefined();

    // 2. Try to access the admin-only route as a viewer (expects 403 Forbidden)
    await request(app.getHttpServer())
      .get('/api/v1/auth/admin-only')
      .set('Authorization', `Bearer ${viewerToken}`)
      .expect(403);

    // 3. Login as a privileged user (admin@test.com)
    const adminLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Secure@123',
      })
      .expect(200);

    const adminToken = adminLoginRes.body.accessToken;
    expect(adminToken).toBeDefined();

    // 4. Try to access the admin-only route as an admin (expects 200 OK)
    const adminAccessRes = await request(app.getHttpServer())
      .get('/api/v1/auth/admin-only')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(adminAccessRes.body.message).toContain('Welcome Admin!');
  });
});
