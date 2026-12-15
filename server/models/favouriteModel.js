import { sql, connectionCheck } from '../config/db.js';

// Get all favourite songs for a user
export async function getFavourites(userId) {
    const pool = await connectionCheck;

    const result = await pool.request()
        .input('userId', sql.BigInt, userId)
        .query(`
            SELECT SongID AS id
            FROM liked_songs
            WHERE UserID = @userId
        `);

    return result.recordset.map(row => String(row.id));
}

// Add a song to the user's favourites
export async function addFavourite(userId, songId) {
    const pool = await connectionCheck;

    const result = await pool.request()
        .input('userId', sql.BigInt, userId)
        .input('songId', sql.BigInt, songId)
        .query(`
            SET XACT_ABORT ON;

            BEGIN TRANSACTION;

            IF NOT EXISTS (
                SELECT 1
                FROM songs WITH (HOLDLOCK)
                WHERE SongID = @songId
            )
            BEGIN
                COMMIT TRANSACTION;

                SELECT CAST(0 AS bit) AS found;

                RETURN;
            END;

            IF NOT EXISTS (
                SELECT 1
                FROM liked_songs WITH (UPDLOCK, HOLDLOCK)
                WHERE UserID = @userId
                    AND SongID = @songId
            )
            BEGIN
                INSERT INTO liked_songs (UserID, SongID)
                VALUES (@userId, @songId);
            END;

            COMMIT TRANSACTION;

            SELECT CAST(1 AS bit) AS found;
        `);

    return result.recordset[0].found;
}

// Remove a song from the user's favourites
export async function removeFavourite(userId, songId) {
    const pool = await connectionCheck;

    await pool.request()
        .input('userId', sql.BigInt, userId)
        .input('songId', sql.BigInt, songId)
        .query(`
            DELETE FROM liked_songs
            WHERE UserID = @userId
                AND SongID = @songId
        `);
}