import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { listSongs, addSong, editSong, removeSong } from '../controllers/songController.js';
import { requireAuth } from '../middleware/auth.js';

const uploadFolder = fileURLToPath(new URL('../uploads/', import.meta.url));

const storage = multer.diskStorage({
  destination: uploadFolder,
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, crypto.randomUUID() + extension);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const isMp3 = extension === '.mp3' && ['audio/mpeg', 'audio/mp3'].includes(file.mimetype);
    const isWav = extension === '.wav' && ['audio/wav', 'audio/wave', 'audio/x-wav'].includes(file.mimetype);
    const isImage = ['.jpg', '.jpeg', '.png'].includes(extension) && ['image/jpeg', 'image/png'].includes(file.mimetype);

    if (file.fieldname === 'audio' && (isMp3 || isWav)) {
      callback(null, true);
    } else if (file.fieldname === 'cover' && isImage) {
      callback(null, true);
    } else {
      callback(new Error('Please select an MP3/WAV file and a JPG/PNG image.'));
    }
  },
});

function uploadFiles(req, res, next) {
  upload.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ])(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}

const router = Router();

router.get('/songs', requireAuth, listSongs);
router.post('/songs', requireAuth, uploadFiles, addSong);
router.put('/songs/:id', requireAuth, editSong);
router.delete('/songs/:id', requireAuth, removeSong);

export default router;