import { Injectable, UnauthorizedException, OnModuleInit, BadRequestException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import type { Pool } from 'mysql2/promise';
import { User, UserRole, Session } from '@chirag-auto-adviser/shared-types';
import { LoginInput } from '@chirag-auto-adviser/shared-validation';
import { DATABASE_POOL } from '../database/database.module';

interface SessionRecord {
  id: string; // Session ID
  userId: string;
  role: string;
  loginTime: string;
  deviceInfo: string;
  refreshToken: string;
  previousRefreshToken?: string;
  createdAt: number;
  lastActiveAt: number;
}

@Injectable()
export class AuthService implements OnModuleInit {
  private revokedTokens = new Set<string>();
  
  private resetTokens: Array<{
    token: string;
    email: string;
    expiresAt: Date;
    used: boolean;
  }> = [];

  private sessions = new Map<string, SessionRecord>();
  private passwordLastChangedAt: number = 0;

  constructor(
    private readonly jwtService: JwtService,
    @Inject(DATABASE_POOL) private readonly pool: any
  ) {}

  async onModuleInit() {
    // Seeding is now handled globally in DatabaseService on startup
  }

  private async logAuthenticationEvent(
    action: 'Login Success' | 'Login Failure' | 'Logout' | 'Password Reset',
    userId: string,
    role: string,
    details: string,
    ipAddress?: string,
  ) {
    const logEntry = {
      id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: userId === 'unknown_user' ? null : userId,
      role,
      module: 'Authentication',
      action,
      details,
      ip_address: ipAddress || '127.0.0.1',
    };

    try {
      await this.pool.query(
        `INSERT INTO audit_logs (id, user_id, role, module, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [logEntry.id, logEntry.user_id, logEntry.role, logEntry.module, logEntry.action, logEntry.details, logEntry.ip_address]
      );
    } catch (err) {
      console.error('[DATABASE LOG ERROR] Failed to save audit log:', err);
    }

    console.log(`[AUDIT LOG] ${action} event created:`, JSON.stringify(logEntry, null, 2));
  }

  async login(credentials: LoginInput, ipAddress?: string): Promise<Session> {
    const { email, password } = credentials;

    // Lookup user in MySQL
    const [users] = await this.pool.query(
      'SELECT users.*, roles.name as role_name FROM users JOIN roles ON users.role_id = roles.id WHERE email = ?',
      [email.toLowerCase()]
    );
    const dbUser = (users as any[])[0];

    if (!dbUser) {
      await this.logAuthenticationEvent(
        'Login Failure',
        'unknown_user',
        'Viewer',
        `Failed login attempt for email: ${email}`,
        ipAddress,
      );
      throw new UnauthorizedException('Invalid username, email, or password.');
    }

    const isPasswordValid = await argon2.verify(dbUser.password, password);
    if (!isPasswordValid) {
      await this.logAuthenticationEvent(
        'Login Failure',
        dbUser.id,
        dbUser.role_name,
        `Incorrect password for email: ${email}`,
        ipAddress,
      );
      throw new UnauthorizedException('Invalid username, email, or password.');
    }

    const targetUser: User = {
      id: dbUser.id,
      firstName: dbUser.first_name,
      lastName: dbUser.last_name,
      email: dbUser.email,
      role: dbUser.role_name as any,
      status: dbUser.status,
      createdAt: new Date(dbUser.created_at).toISOString(),
      updatedAt: new Date(dbUser.updated_at).toISOString(),
    };

    // Generate Session
    const sessionId = `sess_${crypto.randomBytes(12).toString('hex')}`;
    const refreshToken = crypto.randomBytes(32).toString('hex');

    this.sessions.set(sessionId, {
      id: sessionId,
      userId: targetUser.id,
      role: targetUser.role,
      loginTime: new Date().toISOString(),
      deviceInfo: ipAddress || '127.0.0.1',
      refreshToken,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
    });

    const payload = {
      sub: targetUser.id,
      email: targetUser.email,
      role: targetUser.role,
      sid: sessionId,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    await this.logAuthenticationEvent(
      'Login Success',
      targetUser.id,
      targetUser.role,
      `Successfully logged in: ${email}`,
      ipAddress,
    );

    return {
      accessToken,
      refreshToken,
      user: targetUser,
    };
  }

  async logout(token: string, userPayload: any, ipAddress?: string): Promise<void> {
    if (userPayload && userPayload.sid) {
      this.sessions.delete(userPayload.sid);
    }
    this.revokedTokens.add(token);
    await this.logAuthenticationEvent(
      'Logout',
      userPayload?.sub || 'unknown',
      userPayload?.role || 'Viewer',
      `User logged out and session terminated`,
      ipAddress,
    );
  }

  isTokenRevoked(token: string): boolean {
    return this.revokedTokens.has(token);
  }

  isTokenExpiredDueToPasswordReset(iatSeconds: number): boolean {
    return iatSeconds * 1000 < this.passwordLastChangedAt;
  }

  validateSession(sessionId: string): SessionRecord {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new UnauthorizedException('Session not found or invalid');
    }

    const now = Date.now();
    // 12-hour max duration
    if (now - session.createdAt > 12 * 60 * 60 * 1000) {
      this.sessions.delete(sessionId);
      throw new UnauthorizedException('Your session has expired. Please login again.');
    }

    // 30-minute idle duration
    if (now - session.lastActiveAt > 30 * 60 * 1000) {
      this.sessions.delete(sessionId);
      throw new UnauthorizedException('Your session has expired. Please login again.');
    }

    // Update last active time (sliding window)
    session.lastActiveAt = now;
    return session;
  }

  async refreshToken(token: string, ipAddress?: string): Promise<{ accessToken: string; refreshToken: string }> {
    let foundSession: SessionRecord | null = null;
    let reuseDetected = false;

    for (const session of this.sessions.values()) {
      if (session.refreshToken === token) {
        foundSession = session;
        break;
      }
      if (session.previousRefreshToken === token) {
        foundSession = session;
        reuseDetected = true;
        break;
      }
    }

    if (!foundSession) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Token reuse detection -> Terminate the entire session
    if (reuseDetected) {
      this.sessions.delete(foundSession.id);
      await this.logAuthenticationEvent(
        'Logout',
        foundSession.userId,
        foundSession.role,
        `Refresh token reuse detected. Revoking entire session.`,
        ipAddress,
      );
      throw new UnauthorizedException('Refresh token reuse detected. Session terminated.');
    }

    const now = Date.now();
    if (now - foundSession.createdAt > 12 * 60 * 60 * 1000) {
      this.sessions.delete(foundSession.id);
      throw new UnauthorizedException('Your session has expired (maximum duration reached). Please login again.');
    }

    if (now - foundSession.lastActiveAt > 30 * 60 * 1000) {
      this.sessions.delete(foundSession.id);
      throw new UnauthorizedException('Your session has expired due to inactivity. Please login again.');
    }

    // Rotate refresh token
    const newRefreshToken = crypto.randomBytes(32).toString('hex');
    foundSession.previousRefreshToken = token;
    foundSession.refreshToken = newRefreshToken;
    foundSession.lastActiveAt = now;

    const [users] = await this.pool.query('SELECT email FROM users WHERE id = ?', [foundSession.userId]);
    const userEmail = (users as any[])[0]?.email || 'unknown';

    // Generate new access token
    const payload = {
      sub: foundSession.userId,
      email: userEmail,
      role: foundSession.role,
      sid: foundSession.id,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const [users] = await this.pool.query('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    const dbUser = (users as any[])[0];

    if (!dbUser) {
      throw new BadRequestException('Email address not found');
    }

    const token = crypto.randomBytes(20).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    this.resetTokens.push({
      token,
      email: email.toLowerCase(),
      expiresAt,
      used: false,
    });

    console.log(`[MOCK SMTP] Password Reset Link sent to ${email}: http://localhost:3000/reset-password?token=${token}`);
    console.log(`[MOCK SMTP] Token: ${token}`);

    return { message: 'Password reset link generated and logged successfully' };
  }

  async resetPassword(token: string, newPassword: string, ipAddress?: string): Promise<{ message: string }> {
    const resetEntry = this.resetTokens.find(t => t.token === token);

    if (!resetEntry) {
      throw new BadRequestException('Invalid or expired password reset token');
    }

    if (resetEntry.used) {
      throw new BadRequestException('This password reset token has already been used');
    }

    if (new Date() > resetEntry.expiresAt) {
      throw new BadRequestException('This password reset token has expired');
    }

    // Update password
    const hashedPassword = await argon2.hash(newPassword);
    const [users] = await this.pool.query(
      'SELECT users.*, roles.name as role_name FROM users JOIN roles ON users.role_id = roles.id WHERE email = ?',
      [resetEntry.email]
    );
    const dbUser = (users as any[])[0];
    if (!dbUser) {
      throw new BadRequestException('User not found');
    }

    await this.pool.query('UPDATE users SET password = ? WHERE email = ?', [hashedPassword, resetEntry.email]);

    this.passwordLastChangedAt = Date.now();
    resetEntry.used = true;

    // Revoke all active sessions for this user (force logout from all devices)
    for (const [sid, sess] of this.sessions.entries()) {
      if (sess.userId === dbUser.id) {
        this.sessions.delete(sid);
      }
    }

    // Log Password Reset audit event
    await this.logAuthenticationEvent(
      'Password Reset',
      dbUser.id,
      dbUser.role_name,
      `Password successfully reset for user: ${resetEntry.email}`,
      ipAddress,
    );

    return { message: 'Password reset successfully' };
  }

  async validateUserById(id: string): Promise<User | null> {
    try {
      const [users] = await this.pool.query(
        'SELECT users.*, roles.name as role_name FROM users JOIN roles ON users.role_id = roles.id WHERE users.id = ?',
        [id]
      );
      const dbUser = (users as any[])[0];
      if (!dbUser) return null;
      return {
        id: dbUser.id,
        firstName: dbUser.first_name,
        lastName: dbUser.last_name,
        email: dbUser.email,
        role: dbUser.role_name as any,
        status: dbUser.status,
        createdAt: new Date(dbUser.created_at).toISOString(),
        updatedAt: new Date(dbUser.updated_at).toISOString(),
      };
    } catch (err) {
      return null;
    }
  }

  async getActivityLogs(): Promise<any[]> {
    try {
      const [rows] = await this.pool.query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 10');
      return (rows as any[]).map(row => ({
        id: row.id,
        user_id: row.user_id,
        role: row.role,
        module: row.module,
        action: row.action,
        details: row.details,
        ip_address: row.ip_address,
        created_at: new Date(row.created_at).toISOString()
      }));
    } catch (err) {
      return [];
    }
  }
}
