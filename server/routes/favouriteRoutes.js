import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

import {
    getFavourites,
    addFavourite,
    removeFavourite
} from '../models/favouriteModel.js';

const router = Router();

router.use('/favourites', requireAuth);

// Validate the song ID
function validId(value) {
    return (
        /^[1-9]\d{0,18}$/.test(value) &&
        BigInt(value) <= 9223372036854775807n
    );
}

// Get favourite songs
router.get('/favourites', async (req, res) => {
    try {
        const favourites = await getFavourites(req.user.id);

        res.json(favourites);
    } catch (error) {
        console.error('List favourites:', error);

        res.status(500).json({
            error: 'Could not load favourites.'
        });
    }
});

// Add a favourite song
router.put('/favourites/:id', async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).json({
            error: 'Invalid song id.'
        });
    }

    try {
        const found = await addFavourite(
            req.user.id,
            req.params.id
        );

        if (!found) {
            return res.status(404).json({
                error: 'Song not found.'
            });
        }

        res.json({
            liked: true
        });
    } catch (error) {
        console.error('Add favourite:', error);

        res.status(500).json({
            error: 'Could not add favourite.'
        });
    }
});

// Remove a favourite song
router.delete('/favourites/:id', async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).json({
            error: 'Invalid song id.'
        });
    }

    try {
        await removeFavourite(
            req.user.id,
            req.params.id
        );

        res.json({
            liked: false
        });
    } catch (error) {
        console.error('Remove favourite:', error);

        res.status(500).json({
            error: 'Could not remove favourite.'
        });
    }
});

export default router;