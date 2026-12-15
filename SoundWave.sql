/*
* FILE : SoundWave.sql
* PROJECT : Final Project backend
* PROGRAMMER : Precious Orewen, Mohid ali, che ping chien, najaf ali
* FIRST VERSION : 2026-11-08
* DESCRIPTION :
* This collection of sql commands are used in the backend of the SoundWave server
*/

/*CREATE LOGIN Sounder WITH PASSWORD = 'Webber';*/

IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = 'Sounder')
    CREATE LOGIN Sounder WITH PASSWORD = 'Webber', CHECK_POLICY = OFF;
GO

GO
CREATE DATABASE SoundWave;
GO
USE SoundWave;
GO

CREATE TABLE users (
    UserID BIGINT IDENTITY(1,1) CONSTRAINT PK_users PRIMARY KEY,
    username NVARCHAR(50)   NOT NULL CONSTRAINT UQ_users_username UNIQUE,
    email NVARCHAR(255)  NOT NULL CONSTRAINT UQ_users_email UNIQUE,
    password# NVARCHAR(255)  NOT NULL, /*should not be plain text*/
    displayName NVARCHAR(100)  NULL,
    avatar_url NVARCHAR(500)  NULL,
    created_at DATETIME2 NOT NULL CONSTRAINT DF_users_created DEFAULT SYSUTCDATETIME()
);

CREATE TABLE artists (
    ArtistID BIGINT IDENTITY(1,1) CONSTRAINT PK_artists PRIMARY KEY,
    name NVARCHAR(150)  NOT NULL,
    bio NVARCHAR(MAX)  NULL,
    image_url NVARCHAR(500)  NULL
);

CREATE TABLE genres (
    GenreID INT IDENTITY(1,1) CONSTRAINT PK_genres PRIMARY KEY,
    genreName NVARCHAR(50) NOT NULL CONSTRAINT UQ_genres_name UNIQUE
);

CREATE TABLE albums (
    AlbumID BIGINT IDENTITY(1,1) CONSTRAINT PK_albums PRIMARY KEY,
    artistID BIGINT NOT NULL CONSTRAINT FK_albums_artist REFERENCES artists(ArtistID),
    title NVARCHAR(200) NOT NULL,
    album_type VARCHAR(12) NOT NULL CONSTRAINT DF_albums_type DEFAULT 'album' CONSTRAINT CK_albums_type CHECK (album_type IN ('album','single','ep','compilation')),
    cover_url NVARCHAR(500) NULL,
    release_date DATE NULL
);

CREATE TABLE songs (
    SongID BIGINT IDENTITY(1,1) CONSTRAINT PK_songs PRIMARY KEY,
    albumID BIGINT NOT NULL CONSTRAINT FK_songs_album REFERENCES albums(AlbumID) ON DELETE CASCADE,
    genreID INT NULL CONSTRAINT FK_songs_genre REFERENCES genres(GenreID) ON DELETE SET NULL,
    title NVARCHAR(200) NOT NULL,
    duration_sec INT NOT NULL CONSTRAINT CK_songs_duration CHECK (duration_sec > 0),
    audio_url NVARCHAR(500)  NOT NULL,    
    track_number INT NOT NULL,
    uploadedBy BIGINT NULL CONSTRAINT FK_songs_uploader REFERENCES users(UserID),
    CONSTRAINT UQ_songs_album_track UNIQUE (albumID, track_number)
);

CREATE TABLE playlists (
    PlaylistID BIGINT IDENTITY(1,1) CONSTRAINT PK_playlists PRIMARY KEY,
    ownerID BIGINT NOT NULL CONSTRAINT FK_playlists_owner REFERENCES users(UserID) ON DELETE CASCADE,
    name NVARCHAR(100)  NOT NULL,
    description NVARCHAR(500)  NULL,
    cover_url NVARCHAR(500)  NULL,
    is_public BIT NOT NULL CONSTRAINT DF_playlists_public DEFAULT 0,
    created_at  DATETIME2 NOT NULL CONSTRAINT DF_playlists_created DEFAULT SYSUTCDATETIME()
);

CREATE TABLE playlist_songs (
    playlistID BIGINT NOT NULL CONSTRAINT FK_ps_playlist REFERENCES playlists(PlaylistID) ON DELETE CASCADE,
    songID BIGINT NOT NULL CONSTRAINT FK_ps_song REFERENCES songs(SongID) ON DELETE CASCADE,
    position INT NOT NULL,
    added_at DATETIME2 NOT NULL CONSTRAINT DF_ps_added DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_playlist_songs PRIMARY KEY (playlistID, position)
);

CREATE TABLE liked_songs (
    Userid  BIGINT NOT NULL CONSTRAINT FK_ls_user REFERENCES users(UserID) ON DELETE CASCADE,
    Songid  BIGINT NOT NULL CONSTRAINT FK_ls_song REFERENCES songs(SongID) ON DELETE CASCADE,
    liked_at DATETIME2 NOT NULL CONSTRAINT DF_ls_liked DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_liked_songs PRIMARY KEY (UserID, SongID)
);

CREATE TABLE saved_albums (
    userID BIGINT NOT NULL CONSTRAINT FK_sa_user REFERENCES users(UserID) ON DELETE CASCADE,
    albumID BIGINT NOT NULL CONSTRAINT FK_sa_album REFERENCES albums(AlbumID) ON DELETE CASCADE,
    saved_at DATETIME2 NOT NULL CONSTRAINT DF_sa_saved DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_saved_albums PRIMARY KEY (userID, albumID)
);

CREATE TABLE play_history (
    HistoryID BIGINT IDENTITY(1,1) CONSTRAINT PK_play_history PRIMARY KEY,
    userID BIGINT NOT NULL CONSTRAINT FK_ph_user REFERENCES users(UserID) ON DELETE CASCADE,
    songID BIGINT NOT NULL CONSTRAINT FK_ph_song REFERENCES songs(SongID) ON DELETE CASCADE,
    played_at DATETIME2 NOT NULL CONSTRAINT DF_ph_played DEFAULT SYSUTCDATETIME()
);

CREATE USER Sounder FOR LOGIN Sounder;
GO
ALTER ROLE db_datareader ADD MEMBER Sounder;
ALTER ROLE db_datawriter ADD MEMBER Sounder;
GO

SELECT title, uploadedBy FROM songs;