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
import favouriteRoutes from './routes/favouriteRoutes.js';
import { fileURLToPath } from 'url';

const app = express();

// Azure puts a proxy in front of the app; trust it so req.ip is the real user's IP
// (needed by the login rate limit)
app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());

app.use('/', authRoutes);
app.use('/', songRoutes);
app.use('/', favouriteRoutes);

app.use(
    '/uploads',
    express.static(
        fileURLToPath(new URL('./uploads/', import.meta.url))
    )
);

// route to text server connection works
app.get('/testdb', async (req, res) => {
    try {
        const pool = await connectionCheck;

        const result = await pool.request()
            .query('SELECT COUNT(*) AS songs FROM songs');

        res.json({
            ok: true,
            songs: result.recordset[0].songs
        });
    } catch (err) {
        res.status(500).json({
            ok: false,
            error: err.message
        });
    }
});

// serve the built React site (created by "npm run build:azure" in the client folder)
const clientFolder = fileURLToPath(
    new URL('./public/', import.meta.url)
);

app.use(express.static(clientFolder));

// Any other GET request (e.g. /login, /upload) returns the React app,
// so React Router can show the right page, even after a refresh.
app.use((req, res, next) => {
    if (req.method !== 'GET') {
        return next();
    }

    res.sendFile(
        fileURLToPath(
            new URL('./public/index.html', import.meta.url)
        )
    );
});

if (process.env.NODE_ENV !== 'test') {
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

export default app;