import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { getAllSongs, createSong, getSongById, updateSong, deleteSong } from '../models/songModel.js';

const uploadFolder = fileURLToPath(new URL('../uploads/', import.meta.url));

const genres = ['Pop', 'Rock', 'Hip-Hop', 'Rap', 'Jazz', 'Classical', 'Electronic', 'Country', 'Other'];

export async function listSongs(req, res) {
  try {
    const songs = await getAllSongs();
    res.json(songs);
  } 
  catch (err) {
    console.error('list songs error:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
}

// Checks the song details shared by upload and edit; returns an error message or ''
function checkSongDetails(title, artist, genre) {
  if (!title || title.length > 100) {
    return 'Song title must be 1 to 100 characters.';
  }
  if (!artist || artist.length > 100) {
    return 'Artist name must be 1 to 100 characters.';
  }
  if (!genres.includes(genre)) {
    return 'Please select a genre.';
  }
  return '';
}

async function deleteFiles(files) {
  for (const file of files) {
    await fs.unlink(file.path);
  }
}

export async function addSong(req, res) {
  const audio = req.files?.audio?.[0];
  const cover = req.files?.cover?.[0];
  const files = [audio, cover].filter(Boolean);

  if (!audio) {
    await deleteFiles(files);
    return res.status(400).json({ error: 'Please select an MP3 file.' });
  }

  const body = req.body || {};
  const title = String(body.title || '').trim();
  const artist = String(body.artist || '').trim();
  const genre = String(body.genre || '');
  const duration = Math.ceil(Number(body.duration));

    let problem = checkSongDetails(title, artist, genre);

  if (!problem && (!Number.isFinite(duration) || duration <= 0 || duration > 36000)) {
    problem = 'Could not read the song length.';
  }

  if (problem) {
    await deleteFiles(files);
    return res.status(400).json({ error: problem });
  }

    try {
    const audioUrl = '/uploads/' + audio.filename;
    const coverUrl = cover ? '/uploads/' + cover.filename : null;
    const song = await createSong({ title, artist, genre, duration, audioUrl, coverUrl, uploadedBy: req.user.id });
    res.status(201).json({ id: song.id, title, artist, genre, url: audioUrl, cover: coverUrl, uploadedBy: req.user.id });
  } 
  catch (err) {
    await deleteFiles(files);
    console.error('add song error:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
}

// Finds the song in the URL (/songs/:id) and makes sure the logged-in user owns it.
// Sends the error response and returns null if something is wrong.
async function findOwnSong(req, res, action) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid song id.' });
    return null;
  }

  const song = await getSongById(id);

  if (!song) {
    res.status(404).json({ error: 'Song not found.' });
    return null;
  }

  // ids from SQL Server BIGINT columns come back as text, so compare them as text
  if (String(song.uploadedBy) !== String(req.user.id)) {
    res.status(403).json({ error: 'You can only ' + action + ' songs you uploaded.' });
    return null;
  }

  return song;
}

// Deletes an uploaded file (e.g. "/uploads/abc.mp3"); ignores files that are already gone
async function removeUploadedFile(url) {
  if (!url || !url.startsWith('/uploads/')) {
    return;
  }

  const fileName = path.basename(url);

  try {
    await fs.unlink(uploadFolder + fileName);
  }
  catch {
    // the file may not exist on this server (e.g. uploaded on another computer)
  }
}

export async function editSong(req, res) {
  try {
    const song = await findOwnSong(req, res, 'edit');
    if (!song) {
      return;
    }

    const body = req.body || {};
    const title = String(body.title || '').trim();
    const artist = String(body.artist || '').trim();
    const genre = String(body.genre || '');

    const problem = checkSongDetails(title, artist, genre);
    if (problem) {
      return res.status(400).json({ error: problem });
    }

    await updateSong({ id: song.id, title, artist, genre });
    res.json({ id: song.id, title, artist, genre });
  }
  catch (err) {
    console.error('edit song error:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
}

export async function removeSong(req, res) {
  try {
    const song = await findOwnSong(req, res, 'delete');
    if (!song) {
      return;
    }

    await deleteSong(song.id);

    // Only delete the files after the database delete worked
    await removeUploadedFile(song.url);
    await removeUploadedFile(song.cover);

    res.json({ message: 'Song deleted.' });
  }
  catch (err) {
    console.error('delete song error:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
}
