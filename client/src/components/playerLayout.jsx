import { useState, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import Playbar from './playbar.jsx';
import { API_URL } from '../config.js';

function PlayerLayout() {
    const [selectedSong, setSelectedSong] = useState(null);
    const [favourites, setFavourites] = useState([]);
    const [ready, setReady] = useState(false);

    const pending = useRef(new Set());
    const token = localStorage.getItem('token');

    // Load favourite songs from the database
    useEffect(() => {
        const controller = new AbortController();

        setReady(false);
        setFavourites([]);

        async function loadFavourites() {
            try {
                const res = await fetch(API_URL + '/favourites', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    signal: controller.signal
                });

                const data = await res.json();

                if (!res.ok || !Array.isArray(data)) {
                    throw new Error(
                        data.error || 'Could not load favourites.'
                    );
                }

                if (!controller.signal.aborted) {
                    setFavourites(data.map(String));
                    setReady(true);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    alert(error.message);
                }
            }
        }

        loadFavourites();

        return () => controller.abort();
    }, [token]);

    // Remove a deleted song from the favourites list
    function forgetFavourite(songId) {
        setFavourites(previous =>
            previous.filter(id => id !== String(songId))
        );
    }

    // Add or remove a favourite song
    async function toggleFavourite(songId) {
        if (!ready) {
            alert(
                'Favourites are not loaded. Please refresh and try again.'
            );

            return;
        }

        const id = String(songId);

        // Prevent duplicate requests
        if (pending.current.has(id)) {
            return;
        }

        pending.current.add(id);

        const liked = favourites.includes(id);

        try {
            const res = await fetch(
                API_URL + '/favourites/' + encodeURIComponent(id),
                {
                    method: liked ? 'DELETE' : 'PUT',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(
                    data.error || 'Could not update favourite.'
                );
            }

            // Update favourites after the database operation succeeds
            setFavourites(previous =>
                data.liked
                    ? [...new Set([...previous, id])]
                    : previous.filter(item => item !== id)
            );
        } catch (error) {
            alert(error.message);
        } finally {
            pending.current.delete(id);
        }
    }

    return (
        <>
            <Outlet
                context={{
                    selectedSong,
                    setSelectedSong,
                    favourites,
                    toggleFavourite,
                    forgetFavourite
                }}
            />

            <Playbar
                song={selectedSong}
                isFavourite={favourites.includes(String(selectedSong?.id))}
                onToggleFavourite={toggleFavourite}
            />
        </>
    );
}

export default PlayerLayout;