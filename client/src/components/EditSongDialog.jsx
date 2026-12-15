/*
* FILE : EditSongDialog.jsx
* PROJECT : Final Project frontend
* PROGRAMMER : Precious Orewen, Mohid ali, che ping che, najaf ali
* FIRST VERSION : 2026-12-14
* DESCRIPTION :
* A pop-up form to edit a song's title, artist and genre.
* The audio file and cover cannot be changed here.
*/

import { useState, useEffect } from 'react';
import { API_URL } from '../config.js';
import { GENRES } from '../genres.js';
import './editSongDialog.css';

function EditSongDialog({ song, onClose, onSaved }) {
    const [title, setTitle] = useState(song.title);
    const [artist, setArtist] = useState(song.artist);
    const [genre, setGenre] = useState(song.genre || '');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    // Close the form with the Escape key
    useEffect(() => {
        function handleKey(event) {
            if (event.key === 'Escape') {
                onClose();
            }
        }
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [onClose]);

    // Same rules as the Upload page and the server
    function validate() {
        if (!title.trim() || title.trim().length > 100) {
            return 'Song title must be 1 to 100 characters.';
        }
        if (!artist.trim() || artist.trim().length > 100) {
            return 'Artist name must be 1 to 100 characters.';
        }
        if (!GENRES.includes(genre)) {
            return 'Please select a genre.';
        }
        return '';
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const problem = validate();
        if (problem) {
            setError(problem);
            return;
        }

        setError('');
        setSaving(true);

        try {
            const res = await fetch(API_URL + '/songs/' + song.id, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    title: title.trim(),
                    artist: artist.trim(),
                    genre: genre
                })
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Could not save the changes.');
                return;
            }

            onSaved(data);
        } catch {
            setError('Could not reach the server.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="sw-dialog-backdrop">
            <form
                className="sw-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-song-heading"
                onSubmit={handleSubmit}
                noValidate
            >
                <h2 id="edit-song-heading">Edit song</h2>

                <label htmlFor="edit-title">Song title</label>
                <input
                    id="edit-title"
                    type="text"
                    maxLength={100}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    autoFocus
                />

                <label htmlFor="edit-artist">Artist</label>
                <input
                    id="edit-artist"
                    type="text"
                    maxLength={100}
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                />

                <label htmlFor="edit-genre">Genre</label>
                <select
                    id="edit-genre"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                >
                    <option value="">Select a genre</option>
                    {GENRES.map((name) => (
                        <option key={name} value={name}>{name}</option>
                    ))}
                </select>

                {error && <p className="sw-dialog-error" role="alert">{error}</p>}

                <div className="sw-dialog-buttons">
                    <button type="button" className="sw-dialog-cancel" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className="sw-dialog-save" disabled={saving}>
                        {saving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default EditSongDialog;
