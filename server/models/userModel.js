import { sql, connectionCheck } from '../config/db.js';

export async function findUser(identifier) {
  const pool = await connectionCheck;
  const result = await pool.request()
    .input('identifier', sql.NVarChar(255), identifier)
    .query(`
      SELECT UserID, username, email, [password#] AS password_hash , displayName, avatar_url
      FROM users
      WHERE email = @identifier OR username = @identifier
    `);
  return result.recordset[0];
}

export async function createUser({ username, email, passwordHash, displayName }) {
  const pool = await connectionCheck;
  const result = await pool.request()
    .input('username', sql.NVarChar(50), username)
    .input('email', sql.NVarChar(255), email)
    .input('passwordHash', sql.NVarChar(255), passwordHash)
    .input('displayName', sql.NVarChar(100), displayName || username)
    .query(`
      INSERT INTO users (username, email, [password#], displayName)
      OUTPUT INSERTED.UserID, INSERTED.username, INSERTED.email, INSERTED.displayName
      VALUES (@username, @email, @passwordHash, @displayName)
    `);
  return result.recordset[0];
}