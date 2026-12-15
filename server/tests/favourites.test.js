import {
    describe,
    it,
    expect,
    vi,
    beforeEach
} from 'vitest';

import request from 'supertest';
import jwt from 'jsonwebtoken';
import express from 'express';

vi.mock('../models/favouriteModel.js', () => ({
    getFavourites: vi.fn(),
    addFavourite: vi.fn(),
    removeFavourite: vi.fn()
}));

import {
    getFavourites,
    addFavourite,
    removeFavourite
} from '../models/favouriteModel.js';

import routes from '../routes/favouriteRoutes.js';

const app = express();

app.use(routes);

const auth = 'Bearer ' + jwt.sign(
    { id: 7 },
    process.env.JWT_SECRET
);

beforeEach(() => {
    vi.resetAllMocks();
});

describe('Database favourites API', () => {
    it('requires authentication for all operations', async () => {
        const getResponse = await request(app)
            .get('/favourites');

        const putResponse = await request(app)
            .put('/favourites/3');

        const deleteResponse = await request(app)
            .delete('/favourites/3');

        expect(getResponse.status).toBe(401);
        expect(putResponse.status).toBe(401);
        expect(deleteResponse.status).toBe(401);

        expect(getFavourites).not.toHaveBeenCalled();
        expect(addFavourite).not.toHaveBeenCalled();
        expect(removeFavourite).not.toHaveBeenCalled();
    });

    it('loads only the authenticated user’s favourites', async () => {
        getFavourites.mockResolvedValue(['3']);

        const res = await request(app)
            .get('/favourites')
            .set('Authorization', auth);

        expect(res.body).toEqual(['3']);
        expect(getFavourites).toHaveBeenCalledWith(7);
    });

    it('adds a favourite for the authenticated user', async () => {
        addFavourite.mockResolvedValue(true);

        const res = await request(app)
            .put('/favourites/3')
            .set('Authorization', auth);

        expect(res.body).toEqual({
            liked: true
        });

        expect(addFavourite).toHaveBeenCalledWith(7, '3');
    });

    it('removes a favourite for the authenticated user', async () => {
        const res = await request(app)
            .delete('/favourites/3')
            .set('Authorization', auth);

        expect(res.body).toEqual({
            liked: false
        });

        expect(removeFavourite).toHaveBeenCalledWith(7, '3');
    });

    it('rejects invalid ids', async () => {
        const res = await request(app)
            .put('/favourites/abc')
            .set('Authorization', auth);

        expect(res.status).toBe(400);
        expect(addFavourite).not.toHaveBeenCalled();
    });

    it('returns 404 for a missing song', async () => {
        addFavourite.mockResolvedValue(false);

        const res = await request(app)
            .put('/favourites/3')
            .set('Authorization', auth);

        expect(res.status).toBe(404);
    });
});