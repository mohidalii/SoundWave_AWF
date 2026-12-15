import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Playbar from './playbar.jsx';

function getFavouriteStorageKey() {
    try {
        const user = JSON.parse(localStorage.getItem('user'));

        return `soundwave-favourites-${
            user?.id ?? user?.username ?? 'guest'
        }`;
    } catch {
        return 'soundwave-favourites-guest';
    }
}

function PlayerLayout() {
    const [selectedSong, setSelectedSong] = useState(null);
    const [storageKey] = useState(getFavouriteStorageKey);

    const [favourites, setFavourites] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey));
            return Array.isArray(saved) ? saved : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(storageKey, JSON.stringify(favourites));
    }, [favourites, storageKey]);

    function toggleFavourite(songId) {
        setFavourites((previous) => {
            if (previous.includes(songId)) {
                return previous.filter((id) => id !== songId);
            }

            return [...previous, songId];
        });
    }

    return (
        <>
            <Outlet context={{ selectedSong, setSelectedSong, favourites, toggleFavourite }} />

            <Playbar
                song={selectedSong}
                isFavourite={favourites.includes(selectedSong?.id)}
                onToggleFavourite={toggleFavourite}
            />
        </>
    );
}

export default PlayerLayout;