import { sql, connectionCheck } from '../config/db.js';

export async function getAllSongs() {
  const pool = await connectionCheck;
  const result = await pool.request().query(`
    SELECT songs.SongID AS id, songs.title, artists.name AS artist, songs.audio_url AS url, albums.cover_url AS cover
    FROM songs
    JOIN albums ON albums.AlbumID = songs.albumID
    JOIN artists ON artists.ArtistID = albums.artistID
    ORDER BY songs.SongID DESC
  `);
  return result.recordset;
}

export async function createSong({ title, artist, genre, duration, audioUrl, coverUrl }) {
  const pool = await connectionCheck;
  const result = await pool.request()
    .input('title', sql.NVarChar(200), title)
    .input('artist', sql.NVarChar(150), artist)
    .input('genre', sql.NVarChar(50), genre)
    .input('duration', sql.Int, duration)
    .input('audioUrl', sql.NVarChar(500), audioUrl)
    .input('coverUrl', sql.NVarChar(500), coverUrl)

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

      INSERT INTO songs (albumID, genreID, title, duration_sec, audio_url, track_number)
      VALUES (@albumID, @genreID, @title, @duration, @audioUrl, 1);

      SELECT SCOPE_IDENTITY() AS id;

      COMMIT TRANSACTION;
    `);
  
    return result.recordset[0];
}