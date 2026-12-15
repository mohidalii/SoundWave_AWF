/*
* FILE : auth.test.js
* PROJECT : Final Project backend
* PROGRAMMER : Precious Orewen, Mohid ali, che ping chien, najaf ali
* FIRST VERSION : 2026-12-14
* DESCRIPTION :
* Automated API tests for sign up and log in.
* The database functions are replaced with fakes, so no SQL Server is needed.
*/

import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';

// Replace the real database connection, so the tests never connect to SQL Server
vi.mock('../config/db.js', () => ({
  sql: {},
  connectionCheck: Promise.resolve({}),
}));

// Replace the user database functions with fakes that each test controls
vi.mock('../models/userModel.js', () => ({
  findUser: vi.fn(),
  createUser: vi.fn(),
}));

import app from '../app.js';
import { findUser, createUser } from '../models/userModel.js';

// A fake user
const fakeUser = {
  UserID: 1,
  username: 'tester',
  email: 'tester@example.com',
  displayName: 'Tester',
  password_hash: '',
};

beforeAll(async () => {
  // Hash the test password once 
  fakeUser.password_hash = await bcrypt.hash('Password123', 4);
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe('POST /signup', () => {
  // valid sign up creates the user, logs them in, and never saves the plain password
  it('creates an account and returns a token', async () => {
    createUser.mockResolvedValue(fakeUser);

    const res = await request(app).post('/signup').send({
      username: 'tester',
      email: 'Tester@Example.com',
      password: 'Password123',
      displayName: 'Tester',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.username).toBe('tester');

    // The password must be saved as a hash
    const saved = createUser.mock.calls[0][0];
    expect(saved.passwordHash).not.toBe('Password123');
    expect(saved.email).toBe('tester@example.com');
  });

  // sign up must not reach the database when a required field is missing
  it('rejects a request with a missing email', async () => {
    const res = await request(app).post('/signup').send({
      username: 'tester',
      password: 'Password123',
    });

    expect(res.status).toBe(400);
    expect(createUser).not.toHaveBeenCalled();
  });

  // usernames must be 3 to 50 letters, numbers or underscores
  it('rejects an invalid username', async () => {
    const res = await request(app).post('/signup').send({
      username: 'ab',
      email: 'tester@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(400);
  });

  // weak passwords under 8 characters are refused
  it('rejects a password shorter than 8 characters', async () => {
    const res = await request(app).post('/signup').send({
      username: 'tester',
      email: 'tester@example.com',
      password: 'short',
    });

    expect(res.status).toBe(400);
  });

  // very long passwords get an error reply instead of leaving the request hanging
  it('rejects a password made of 8 spaces', async () => {
    const res = await request(app).post('/signup').send({
      username: 'tester',
      email: 'tester@example.com',
      password: '        ',
    });

    expect(res.status).toBe(400);
    expect(createUser).not.toHaveBeenCalled();
  });

  // Purpose: very long passwords get an error reply instead of leaving the request hanging
  it('rejects a password longer than 72 bytes', async () => {
    const res = await request(app)
      .post('/signup')
      .timeout(2000)
      .send({
        username: 'tester',
        email: 'tester@example.com',
        password: 'a'.repeat(80),
      });

    expect(res.status).toBe(400);
  });

  // two accounts cannot share the same email
  it('returns 409 when the email is already used', async () => {
    // This is the error for a duplicate unique value
    createUser.mockRejectedValue({ number: 2627, message: 'Violation of UQ_users_email' });

    const res = await request(app).post('/signup').send({
      username: 'tester',
      email: 'tester@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(409);
    expect(res.body.error).toContain('email');
  });
});

describe('POST /login', () => {
  // right username and password return a login token
  it('logs in with the correct password', async () => {
    findUser.mockResolvedValue(fakeUser);

    const res = await request(app).post('/login').send({
      identifier: 'tester',
      password: 'Password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('tester@example.com');
  });

  // wrong password must not log the user in
  it('rejects a wrong password', async () => {
    findUser.mockResolvedValue(fakeUser);

    const res = await request(app).post('/login').send({
      identifier: 'tester',
      password: 'WrongPassword1',
    });

    expect(res.status).toBe(401);
    expect(res.body.token).toBeUndefined();
  });

  // unknown username or email must not log anyone in
  it('rejects a user that does not exist', async () => {
    findUser.mockResolvedValue(undefined);

    const res = await request(app).post('/login').send({
      identifier: 'nobody',
      password: 'Password123',
    });

    expect(res.status).toBe(401);
  });

  // empty login form is refused before checking the database
  it('rejects empty fields', async () => {
    const res = await request(app).post('/login').send({});

    expect(res.status).toBe(400);
    expect(findUser).not.toHaveBeenCalled();
  });
});