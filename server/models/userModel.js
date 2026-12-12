import { sql, connectionCheck } from '../config/db.js';

export async function findUser(identifier) {
  const pool = await connectionCheck;
  const result = await pool.request()
    .input('identifier', sql.NVarChar(255), identifier)
    .query(`
      SELECT UserID, username, email, password_hash, displayName, avatar_url
      FROM users
      WHERE email = @identifier OR username = @identifier
    `);
  return result.recordset[0];
}