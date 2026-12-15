/*
* FILE : songs.test.js
* PROJECT : Final Project backend
* PROGRAMMER : Precious Orewen, Mohid ali, che ping chien, najaf ali
* FIRST VERSION : 2026-12-14
* DESCRIPTION :
* Automated API tests for listing songs and uploading a song.
* The database functions are replaced with fakes, so no SQL Server is needed.
* Files uploaded during the tests are deleted afterwards.
*/

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';

// Replace the real database connection, so the tests never connect to SQL Server
vi.mock('../config/db.js', () => ({
  sql: {},
  connectionCheck: Promise.resolve({}),
}));

// Replace the song database functions with fakes that each test controls
vi.mock('../models/songModel.js', () => ({
  getAllSongs: vi.fn(),
  createSong: vi.fn(),
  getSongById: vi.fn(),
  updateSong: vi.fn(),
  deleteSong: vi.fn(),
}));

import app from '../app.js';
import { getAllSongs, createSong, getSongById, updateSong, deleteSong } from '../models/songModel.js';

const uploadFolder = fileURLToPath(new URL('../uploads/', import.meta.url));
let filesBefore = [];

// A valid login token, made with the test secret from vitest.config.js
const token = jwt.sign({ id: 1, username: 'tester' }, process.env.JWT_SECRET);

// Small fake files 
const fakeMp3 = Buffer.from('fake mp3 data');
const fakePng = Buffer.from('fake png data');

beforeAll(async () => {
  filesBefore = await fs.readdir(uploadFolder);
});

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(async () => {
  // Delete any files the tests uploaded
  const filesNow = await fs.readdir(uploadFolder);
  for (const file of filesNow) {
    if (!filesBefore.includes(file)) {
      await fs.unlink(uploadFolder + file);
    }
  }
});

// Sends an upload request with the fields the Upload page sends
function uploadSong(fields) {
  const req = request(app)
    .post('/songs')
    .set('Authorization', 'Bearer ' + token);

  for (const [name, value] of Object.entries(fields)) {
    req.field(name, value);
  }
  return req;
}

describe('GET /songs', () => {
    // visitor who is not logged in must not see the song list
  it('rejects a request without a token', async () => {
    const res = await request(app).get('/songs');

    expect(res.status).toBe(401);
    expect(getAllSongs).not.toHaveBeenCalled();
  });

  // a fake or broken token must be blocked like no token at all
  // logged-in user gets the songs from the database as JSON
  it('returns the song list when logged in', async () => {
    getAllSongs.mockResolvedValue([
      { id: 1, title: 'Song One', artist: 'Artist', url: '/uploads/a.mp3', cover: null },
    ]);

    const res = await request(app)
      .get('/songs')
      .set('Authorization', 'Bearer ' + token);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Song One');
  });
});

describe('POST /songs (upload)', () => {
  // valid upload is saved and returns the song with its file URLs
  it('uploads a song with a cover', async () => {
    createSong.mockResolvedValue({ id: 5 });

    const res = await uploadSong({ title: 'My Song', artist: 'Me', genre: 'Pop', duration: '180.4' })
      .attach('audio', fakeMp3, { filename: 'song.mp3', contentType: 'audio/mpeg' })
      .attach('cover', fakePng, { filename: 'cover.png', contentType: 'image/png' });

    expect(res.status).toBe(201);
    expect(res.body.id).toBe(5);
    expect(res.body.url).toMatch(/^\/uploads\/.+\.mp3$/);
    expect(res.body.cover).toMatch(/^\/uploads\/.+\.png$/);

    // Duration is rounded up to whole seconds before saving
    const saved = createSong.mock.calls[0][0];
    expect(saved.title).toBe('My Song');
    expect(saved.duration).toBe(181);

    // The logged-in user (id 1 in the test token) is saved as the uploader
    expect(saved.uploadedBy).toBe(1);
  });

  // only logged-in users are allowed to upload songs
  it('rejects an upload without a token', async () => {
    const res = await request(app)
      .post('/songs')
      .field('title', 'My Song')
      .attach('audio', fakeMp3, { filename: 'song.mp3', contentType: 'audio/mpeg' });

    expect(res.status).toBe(401);
    expect(createSong).not.toHaveBeenCalled();
  });

  // song cannot be saved without its MP3/WAV file
  it('rejects an upload without an audio file', async () => {
    const res = await uploadSong({ title: 'My Song', artist: 'Me', genre: 'Pop', duration: '180' });

    expect(res.status).toBe(400);
    expect(createSong).not.toHaveBeenCalled();
  });

  // only audio files are accepted, other file types are refused
  it('rejects a file that is not MP3 or WAV', async () => {
    const res = await uploadSong({ title: 'My Song', artist: 'Me', genre: 'Pop', duration: '180' })
      .attach('audio', Buffer.from('hello'), { filename: 'notes.txt', contentType: 'text/plain' });

    expect(res.status).toBe(400);
    expect(createSong).not.toHaveBeenCalled();
  });

  // bad song details are refused and the file is not left on the server
  // The genre must be one of the allowed values
});

// A fake song row owned by user 1 (the user in the test token)
// (SQL Server returns BIGINT ids as text, so they are strings here too)
function fakeSong(changes) {
  return {
    id: '7',
    uploadedBy: '1',
    albumID: '7',
    url: '/uploads/test-song.mp3',
    cover: '/uploads/test-cover.png',
    ...changes,
  };
}

describe('PUT /songs/:id (edit)', () => {
  // the owner can change the title, artist and genre
  it('lets the owner edit their song', async () => {
    getSongById.mockResolvedValue(fakeSong());

    const res = await request(app)
      .put('/songs/7')
      .set('Authorization', 'Bearer ' + token)
      .send({ title: '  New Title  ', artist: 'New Artist', genre: 'Rock' });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('New Title');
    expect(updateSong).toHaveBeenCalledWith({ id: '7', title: 'New Title', artist: 'New Artist', genre: 'Rock' });
  });

  // nobody can edit a song that another user uploaded
  it('refuses to edit another user\'s song', async () => {
    getSongById.mockResolvedValue(fakeSong({ uploadedBy: '2' }));

    const res = await request(app)
      .put('/songs/7')
      .set('Authorization', 'Bearer ' + token)
      .send({ title: 'Hacked', artist: 'Me', genre: 'Pop' });

    expect(res.status).toBe(403);
    expect(updateSong).not.toHaveBeenCalled();
  });

  //a song id that does not exist gives 404
  it('returns 404 for a song that does not exist', async () => {
    getSongById.mockResolvedValue(undefined);

    const res = await request(app)
      .put('/songs/999')
      .set('Authorization', 'Bearer ' + token)
      .send({ title: 'New Title', artist: 'Me', genre: 'Pop' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /songs/:id', () => {
  // the owner can delete their song, and its audio and cover files are removed
  it('lets the owner delete their song and its files', async () => {
    await fs.writeFile(uploadFolder + 'test-song.mp3', 'fake');
    await fs.writeFile(uploadFolder + 'test-cover.png', 'fake');
    getSongById.mockResolvedValue(fakeSong());

    const res = await request(app)
      .delete('/songs/7')
      .set('Authorization', 'Bearer ' + token);

    expect(res.status).toBe(200);
    expect(deleteSong).toHaveBeenCalledWith('7');

    const filesNow = await fs.readdir(uploadFolder);
    expect(filesNow).not.toContain('test-song.mp3');
    expect(filesNow).not.toContain('test-cover.png');
  });

  // nobody can delete a song that another user uploaded
  it('refuses to delete another user\'s song', async () => {
    getSongById.mockResolvedValue(fakeSong({ uploadedBy: '2' }));

    const res = await request(app)
      .delete('/songs/7')
      .set('Authorization', 'Bearer ' + token);

    expect(res.status).toBe(403);
    expect(deleteSong).not.toHaveBeenCalled();
  });
});