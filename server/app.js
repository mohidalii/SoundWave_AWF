/*
* FILE : app.js
* PROJECT : Final Project backend
* PROGRAMMER : Precious Orewen, Mohid ali, che ping che, najaf ali
* FIRST VERSION : 2026-11-08
* DESCRIPTION :
* This code is the base of the server
*/

import express from 'express';
import cors from 'cors';
import { connectionCheck } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import songRoutes from './routes/songRoutes.js';
import { fileURLToPath } from 'url';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/', authRoutes);
app.use('/', songRoutes);
app.use('/uploads', express.static(fileURLToPath(new URL('./uploads/', import.meta.url))));

// route to text server connection works 
app.get('/testdb', async (req, res) => {
  try {
    const pool = await connectionCheck;
    const result = await pool.request().query('SELECT COUNT(*) AS songs FROM songs');
    res.json({ ok: true, songs: result.recordset[0].songs });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));