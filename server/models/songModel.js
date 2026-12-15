import { sql, connectionCheck } from '../config/db.js';

export async function getAllSongs() {
  const pool = await connectionCheck;
  const result = await pool.request().query(`
    SELECT songs.SongID AS id, songs.title, artists.name AS artist, genres.genreName AS genre,
           songs.audio_url AS url, albums.cover_url AS cover, songs.uploadedBy
    FROM songs
    JOIN albums ON albums.AlbumID = songs.albumID
    JOIN artists ON artists.ArtistID = albums.artistID
    LEFT JOIN genres ON genres.GenreID = songs.genreID
    ORDER BY songs.SongID DESC
  `);
  return result.recordset;
}

export async function createSong({ title, artist, genre, duration, audioUrl, coverUrl, uploadedBy }) {
  const pool = await connectionCheck;
  const result = await pool.request()
    .input('title', sql.NVarChar(200), title)
    .input('artist', sql.NVarChar(150), artist)
    .input('genre', sql.NVarChar(50), genre)
    .input('duration', sql.Int, duration)
    .input('audioUrl', sql.NVarChar(500), audioUrl)
    .input('coverUrl', sql.NVarChar(500), coverUrl)
    .input('uploadedBy', sql.BigInt, uploadedBy)

        .query(`
      SET XACT_ABORT ON;
      BEGIN TRANSACTION;

      DECLARE @artistID BIGINT;
      SELECT TOP 1 @artistID = ArtistID FROM artists WHERE name = @artist;

      IF @artistID IS NULL
      BEGIN
        INSERT INTO artists (name) VALUES (@artist);
        SET @artistID = SCOPE_IDENTITY();
      END

      DECLARE @genreID INT;
      SELECT @genreID = GenreID FROM genres WHERE genreName = @genre;

      IF @genreID IS NULL
      BEGIN
        INSERT INTO genres (genreName) VALUES (@genre);
        SET @genreID = SCOPE_IDENTITY();
      END

      DECLARE @albumID BIGINT;
      INSERT INTO albums (artistID, title, album_type, cover_url) VALUES (@artistID, @title, 'single', @coverUrl);
      SET @albumID = SCOPE_IDENTITY();

      INSERT INTO songs (albumID, genreID, title, duration_sec, audio_url, track_number, uploadedBy)
      VALUES (@albumID, @genreID, @title, @duration, @audioUrl, 1, @uploadedBy);

      SELECT SCOPE_IDENTITY() AS id;

      COMMIT TRANSACTION;
    `);
  
    return result.recordset[0];
}

// Finds one song with the info needed to check the owner and delete its files
export async function getSongById(id) {
  const pool = await connectionCheck;
  const result = await pool.request()
    .input('id', sql.BigInt, id)
    .query(`
      SELECT songs.SongID AS id, songs.uploadedBy, songs.albumID,
             songs.audio_url AS url, albums.cover_url AS cover
      FROM songs
      JOIN albums ON albums.AlbumID = songs.albumID
      WHERE songs.SongID = @id
    `);
  return result.recordset[0];
}

// Changes the title, artist and genre of a song
// (each uploaded song has its own single album, so the album is updated too)
export async function updateSong({ id, title, artist, genre }) {
  const pool = await connectionCheck;
  await pool.request()
    .input('id', sql.BigInt, id)
    .input('title', sql.NVarChar(200), title)
    .input('artist', sql.NVarChar(150), artist)
    .input('genre', sql.NVarChar(50), genre)
    .query(`
      SET XACT_ABORT ON;
      BEGIN TRANSACTION;

      DECLARE @artistID BIGINT;
      SELECT TOP 1 @artistID = ArtistID FROM artists WHERE name = @artist;

      IF @artistID IS NULL
      BEGIN
        INSERT INTO artists (name) VALUES (@artist);
        SET @artistID = SCOPE_IDENTITY();
      END

      DECLARE @genreID INT;
      SELECT @genreID = GenreID FROM genres WHERE genreName = @genre;

      IF @genreID IS NULL
      BEGIN
        INSERT INTO genres (genreName) VALUES (@genre);
        SET @genreID = SCOPE_IDENTITY();
      END

      UPDATE songs SET title = @title, genreID = @genreID WHERE SongID = @id;

      UPDATE albums SET title = @title, artistID = @artistID
      WHERE AlbumID = (SELECT albumID FROM songs WHERE SongID = @id);

      COMMIT TRANSACTION;
    `);
}

// Deletes a song, and its album if no other songs use that album
// (likes, playlists and play history are removed automatically by ON DELETE CASCADE)
export async function deleteSong(id) {
  const pool = await connectionCheck;
  await pool.request()
    .input('id', sql.BigInt, id)
    .query(`
      SET XACT_ABORT ON;
      BEGIN TRANSACTION;

      DECLARE @albumID BIGINT;
      SELECT @albumID = albumID FROM songs WHERE SongID = @id;

      DELETE FROM songs WHERE SongID = @id;

      IF NOT EXISTS (SELECT 1 FROM songs WHERE albumID = @albumID)
      BEGIN
        DELETE FROM albums WHERE AlbumID = @albumID;
      END

      COMMIT TRANSACTION;
    `);
}
