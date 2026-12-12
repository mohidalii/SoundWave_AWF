import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findByIdentifier, createUser } from '../models/userModel.js';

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

    const user = await findByIdentifier(identifier.trim());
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