/*
* FILE : rateLimit.test.js
* PROJECT : Final Project backend
* PROGRAMMER : Precious Orewen, Mohid ali, che ping chien, najaf ali
* FIRST VERSION : 2026-12-14
* DESCRIPTION :
* Automated tests for the login rate limit (10 failed attempts per IP per 15 minutes).
* Each test uses a different fake IP address so the counters do not mix.
* The database functions are replaced with fakes, so no SQL Server is needed.
*/

import { describe, it, expect, vi, beforeAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';

// Replace the real database connection, so the tests never connect to SQL Server
vi.mock('../config/db.js', () => ({
  sql: {},
  connectionCheck: Promise.resolve({}),
}));

// Replace the user database functions with fakes
vi.mock('../models/userModel.js', () => ({
  findUser: vi.fn(),
  createUser: vi.fn(),
}));

import app from '../app.js';
import { findUser } from '../models/userModel.js';

beforeAll(async () => {
  // Every login in these tests finds this user, with the password "Password123"
  findUser.mockResolvedValue({
    UserID: 1,
    username: 'tester',
    email: 'tester@example.com',
    displayName: 'Tester',
    password_hash: await bcrypt.hash('Password123', 4),
  });
});

// Sends one login request that looks like it came from the given IP
// (on Azure the real IP arrives in the X-Forwarded-For header)
function loginFrom(ip, password) {
  return request(app)
    .post('/login')
    .set('X-Forwarded-For', ip)
    .send({ identifier: 'tester', password: password });
}

describe('Login rate limit', () => {
  // after 10 wrong passwords, the same IP is blocked, even with the right password
  it('blocks an IP after 10 failed attempts', async () => {
    for (let i = 0; i < 10; i++) {
      const res = await loginFrom('10.0.0.1', 'WrongPassword1');
      expect(res.status).toBe(401);
    }

    const blocked = await loginFrom('10.0.0.1', 'Password123');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toContain('Too many login attempts');
  });

  // one user typing wrong passwords must not lock out other users
  it('does not block a different IP', async () => {
    for (let i = 0; i < 10; i++) {
      await loginFrom('10.0.0.2', 'WrongPassword1');
    }

    const otherUser = await loginFrom('10.0.0.3', 'Password123');
    expect(otherUser.status).toBe(200);
  });

  // normal users who log in correctly many times are never blocked
  it('does not count successful logins', async () => {
    for (let i = 0; i < 12; i++) {
      const res = await loginFrom('10.0.0.4', 'Password123');
      expect(res.status).toBe(200);
    }
  });

  // Azure adds a changing port to the IP, it must still count as the same user
  it('treats the same IP with different ports as one user', async () => {
    for (let i = 0; i < 10; i++) {
      await loginFrom('10.0.0.5:' + (40000 + i), 'WrongPassword1');
    }

    const blocked = await loginFrom('10.0.0.5:49999', 'Password123');
    expect(blocked.status).toBe(429);
  });
});