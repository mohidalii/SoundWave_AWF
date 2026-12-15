import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import Navbar from '../components/navbar.jsx';
import Songcard from '../components/songcard.jsx';
import EditSongDialog from '../components/EditSongDialog.jsx';
import './Home.css';
import { API_URL } from '../config.js';

// Gets the logged-in user's id (saved at login) as text, or '' if missing
function getCurrentUserId() {
    try {
        const user = JSON.parse(localStorage.getItem('user'));

        return user?.id ? String(user.id) : '';
    } catch {
        return '';
    }
}

function Home() {
    const {
        selectedSong,
        setSelectedSong,
        favourites,
        toggleFavourite,
        forgetFavourite
    } = useOutletContext();

    const [searchQuery, setSearchQuery] = useState('');
    const [songs, setSongs] = useState([]);
    const [editingSong, setEditingSong] = useState(null);
    const [currentUserId] = useState(getCurrentUserId);

    useEffect(() => {
        async function loadSongs() {
            try {
                const res = await fetch(API_URL + '/songs', {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                });

                const data = await res.json();

                if (!res.ok) {
                    console.error(data.error);
                    return;
                }

                const loadedSongs = data.map((song) => ({
                    id: String(song.id),
                    title: song.title,
                    artist: song.artist,
                    genre: song.genre,
                    url: API_URL + song.url,
                    cover: song.cover ? API_URL + song.cover : '',
                    uploadedBy: song.uploadedBy ? String(song.uploadedBy) : ''
                }));

                setSongs(loadedSongs);
            } catch (error) {
                console.error(error);
            }
        }

        loadSongs();
    }, []);

    const searchWords = searchQuery
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter((word) => word !== '');

    const filteredSongs = songs.filter((song) => {
        const songWords = `${song.title} ${song.artist}`
            .toLowerCase()
            .split(/[^\p{L}\p{N}]+/u);

        return searchWords.every((word) =>
            songWords.includes(word)
        );
    });

    const favouriteSongs = songs.filter((song) =>
        favourites.includes(song.id)
    );

    // After saving the edit form, show the new details without reloading the page
    function handleSongSaved(updated) {
        function applyChanges(song) {
            return {
                ...song,
                title: updated.title,
                artist: updated.artist,
                genre: updated.genre
            };
        }

        setSongs((previous) =>
            previous.map((song) =>
                song.id === String(updated.id)
                    ? applyChanges(song)
                    : song
            )
        );

        if (selectedSong?.id === String(updated.id)) {
            setSelectedSong(applyChanges(selectedSong));
        }

        setEditingSong(null);
    }

    async function handleDeleteSong(song) {
        if (!window.confirm(`Delete "${song.title}"? This cannot be undone.`)) {
            return;
        }

        try {
            const res = await fetch(API_URL + '/songs/' + song.id, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.error || 'Could not delete the song.');
                return;
            }

            setSongs((previous) =>
                previous.filter((item) => item.id !== song.id)
            );

            if (selectedSong?.id === song.id) {
                setSelectedSong(null);
            }

            // SQL Server removes likes automatically when a song is deleted.
            forgetFavourite(song.id);
        } catch {
            alert('Could not reach the server.');
        }
    }

    function renderSongCard(song) {
        return (
            <Songcard
                key={song.id}
                song={song}
                onSelect={setSelectedSong}
                isSelected={selectedSong?.id === song.id}
                isFavourite={favourites.includes(song.id)}
                onToggleFavourite={toggleFavourite}
                canEdit={
                    currentUserId !== '' &&
                    song.uploadedBy === currentUserId
                }
                onEdit={setEditingSong}
                onDelete={handleDeleteSong}
            />
        );
    }

    return (
        <div className="sw-home-page">
            <Navbar />

            <main className="sw-home">
                <h1>Welcome to SoundWave</h1>

                <p className="sw-home-subtitle">
                    Discover and enjoy your music.
                </p>

                <div className="sw-search-container">
                    <input
                        type="search"
                        className="sw-search-input"
                        placeholder="Search songs or artists..."
                        aria-label="Search songs or artists"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                    />

                    {searchQuery && (
                        <button
                            className="sw-clear-search"
                            onClick={() => setSearchQuery('')}
                        >
                            Clear
                        </button>
                    )}
                </div>

                <section className="sw-music-section">
                    <div className="sw-results-header">
                        <h2>
                            {searchQuery.trim()
                                ? 'Search Results'
                                : 'Featured Songs'}
                        </h2>

                        <span>
                            {filteredSongs.length}{' '}
                            {filteredSongs.length === 1 ? 'song' : 'songs'}
                        </span>
                    </div>

                    {filteredSongs.length > 0 ? (
                        <div className="sw-song-grid">
                            {filteredSongs.map(renderSongCard)}
                        </div>
                    ) : (
                        <div className="sw-no-results">
                            <h3>No songs found</h3>

                            <p>
                                Try searching for a different song or artist.
                            </p>

                            <button onClick={() => setSearchQuery('')}>
                                Clear Search
                            </button>
                        </div>
                    )}
                </section>

                {!searchQuery.trim() && (
                    <section className="sw-favourites-section">
                        <div className="sw-results-header">
                            <h2>Favourite Songs</h2>

                            <span>
                                {favouriteSongs.length}{' '}
                                {favouriteSongs.length === 1 ? 'song' : 'songs'}
                            </span>
                        </div>

                        {favouriteSongs.length > 0 ? (
                            <div className="sw-song-grid">
                                {favouriteSongs.map(renderSongCard)}
                            </div>
                        ) : (
                            <div className="sw-empty-favourites">
                                <span>♡</span>

                                <h3>No favourite songs yet</h3>

                                <p>
                                    Click the heart on any song to add it to your favourites.
                                </p>
                            </div>
                        )}
                    </section>
                )}
            </main>

            {editingSong && (
                <EditSongDialog
                    song={editingSong}
                    onClose={() => setEditingSong(null)}
                    onSaved={handleSongSaved}
                />
            )}
        </div>
    );
}

export default Home;