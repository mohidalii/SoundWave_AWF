/*
* FILE : SoundWave.sql
* PROJECT : Final Project backend
* PROGRAMMER : Precious Orewen, Mohid ali, che ping che, najaf ali
* FIRST VERSION : 2026-11-08
* DESCRIPTION :
* This collection of sql commands are used in the backend of the SoundWave server
*/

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


CREATE TABLE genres (
    GenreID INT IDENTITY(1,1) CONSTRAINT PK_genres PRIMARY KEY,
    genreName  NOT NULL CONSTRAINT UQ_genres_name UNIQUE
);

CREATE TABLE songs (
    SongID BIGINT IDENTITY(1,1) CONSTRAINT PK_songs PRIMARY KEY,
    genreID INT NULL CONSTRAINT FK_songs_genre REFERENCES genres(GenreID) ON DELETE SET NULL,
    title NVARCHAR(200) NOT NULL,
    duration_sec INT NOT NULL CONSTRAINT CK_songs_duration CHECK (duration_sec > 0),
    audio_url NVARCHAR(500)  NOT NULL,    
);

CREATE TABLE playlists (
    PlaylistsID BIGINT IDENTITY(1,1) CONSTRAINT PK_playlists PRIMARY KEY,
    ownerID BIGINT NOT NULL CONSTRAINT FK_playlists_owner REFERENCES users(UserID) ON DELETE CASCADE,
    name NVARCHAR(100)  NOT NULL,
    description NVARCHAR(500)  NULL,
    cover_url NVARCHAR(500)  NULL,
    is_public BIT NOT NULL CONSTRAINT DF_playlists_public DEFAULT 0,
    created_at  DATETIME2 NOT NULL CONSTRAINT DF_playlists_created DEFAULT SYSUTCDATETIME()
);


CREATE TABLE liked_songs (
    Userid  BIGINT NOT NULL CONSTRAINT FK_ls_user REFERENCES users(UserID) ON DELETE CASCADE,
    Songid  BIGINT NOT NULL CONSTRAINT FK_ls_song REFERENCES songs(SongID) ON DELETE CASCADE,
    liked_at DATETIME2 NOT NULL CONSTRAINT DF_ls_liked DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_liked_songs PRIMARY KEY (UserID, SongID)
);