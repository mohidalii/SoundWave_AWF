import { useState, useEffect } from 'react';
import Navbar from '../components/navbar.jsx';
import Playbar from '../components/playbar.jsx';
import Songcard from '../components/songcard.jsx';
import './Home.css';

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

function Home() {
    const [selectedSong, setSelectedSong] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [songs, setSongs] = useState([]);

    const [storageKey] = useState(getFavouriteStorageKey);

    const [favourites, setFavourites] = useState(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem(storageKey)
            );

            return Array.isArray(saved) ? saved : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        document.title = 'SoundWave | Home';
    }, []);

    useEffect(() => {
        localStorage.setItem(
            storageKey,
            JSON.stringify(favourites)
        );
    }, [favourites, storageKey]);

    useEffect(() => {
    async function loadSongs() {
        try {
            const res = await fetch('http://localhost:5000/songs', {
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
                id: Number(song.id),
                title: song.title,
                artist: song.artist,
                url: 'http://localhost:5000' + song.url,
                cover: song.cover ? 'http://localhost:5000' + song.cover : ''
            }));

            setSongs(loadedSongs);
        } catch (error) {
            console.error(error);
        }
    }

    loadSongs();
    }, []);
    
    function toggleFavourite(songId) {
        setFavourites((previous) => {
            if (previous.includes(songId)) {
                return previous.filter((id) => id !== songId);
            }

            return [...previous, songId];
        });
    }

    const searchWords = searchQuery
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== '');

    const filteredSongs = songs.filter((song) => {
        const songWords = `${song.title} ${song.artist}`
            .toLowerCase()
            .split(/[^\p{L}\p{N}]+/u);

        return searchWords.every((word) => songWords.includes(word));
    });

    const favouriteSongs = songs.filter((song) =>
        favourites.includes(song.id)
    );

    function renderSongCard(song) {
        return (
            <Songcard
                key={song.id}
                song={song}
                onSelect={setSelectedSong}
                isSelected={selectedSong?.id === song.id}
                isFavourite={favourites.includes(song.id)}
                onToggleFavourite={toggleFavourite}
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
                        onChange={(event) =>
                            setSearchQuery(event.target.value)
                        }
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
                            {filteredSongs.length === 1
                                ? 'song'
                                : 'songs'}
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
                                Try searching for a different song
                                or artist.
                            </p>

                            <button
                                onClick={() => setSearchQuery('')}
                            >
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
                                {favouriteSongs.length === 1
                                    ? 'song'
                                    : 'songs'}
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
                                    Click the heart on any song
                                    to add it to your favourites.
                                </p>
                            </div>
                        )}
                    </section>
                )}
            </main>

            <Playbar song={selectedSong} />
        </div>
    );
}

export default Home;