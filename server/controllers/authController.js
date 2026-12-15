import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUser, createUser } from '../models/userModel.js';

function signToken(user) {
  return jwt.sign(
    { id: user.UserID, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function publicUser(user) {
  return {
    id: user.UserID,
    username: user.username,
    email: user.email,
    displayName: user.displayName,
  };
}

export async function login(req, res) {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Please fill in both fields.' });
    }

    const user = await findUser(identifier.trim());
    const valid = user && (await bcrypt.compare(password, user.password_hash));

    if (!valid) {
      return res.status(401).json({ error: 'Invalid email/username or password.' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
}

export async function signup(req, res) {
  try {
    let { username, email, password, displayName } = req.body;

    if ([username, email, password].some((v) => typeof v !== 'string')) {
      return res.status(400).json({ error: 'Username, email and password are required.' });
    }

    username = username.trim();
    email = email.trim().toLowerCase();
    displayName = typeof displayName === 'string' ? displayName.trim().slice(0, 100) : '';

    if (!/^[a-zA-Z0-9_]{3,50}$/.test(username)) {
      return res.status(400).json({
        error: 'Username must be 3 to 50 characters: letters, numbers and underscores only.',
      });
    }
    if (email.length > 255 || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email.' });
    }
    if (password.trim().length < 8 ) {
      return res.status(400).json({ error: 'Password must be atleast 8 characters.' });
    }
    if (new TextEncoder().encode(password).length > 72){
      return res.status(400).json({ error: 'Password is too long.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({ username, email, passwordHash, displayName });

    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    // checks if email is already in use 
    if (err.number === 2627 || err.number === 2601) {
      const field = /UQ_users_email/i.test(err.message) ? 'email' : 'username';
      return res.status(409).json({ error: `That ${field} is already in use.` });
    }
    console.error('signup error:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
}