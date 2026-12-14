import fs from 'fs/promises';
import { getAllSongs, createSong } from '../models/songModel.js';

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

    let problem = '';

  if (!title || title.length > 100) {
    problem = 'Song title must be 1 to 100 characters.';
  } 
  else if (!artist || artist.length > 100) {
    problem = 'Artist name must be 1 to 100 characters.';
  } 
  else if (!genres.includes(genre)) {
    problem = 'Please select a genre.';
  } 
  else if (!Number.isFinite(duration) || duration <= 0 || duration > 36000) {
    problem = 'Could not read the song length.';
  }

  if (problem) {
    await deleteFiles(files);
    return res.status(400).json({ error: problem });
  }

    try {
    const audioUrl = '/uploads/' + audio.filename;
    const coverUrl = cover ? '/uploads/' + cover.filename : null;
    const song = await createSong({ title, artist, genre, duration, audioUrl, coverUrl });
    res.status(201).json({ id: song.id, title, artist, url: audioUrl, cover: coverUrl });
  } 
  catch (err) {
    await deleteFiles(files);
    console.error('add song error:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
}