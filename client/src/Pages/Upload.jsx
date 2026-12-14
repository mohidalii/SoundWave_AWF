import { useState, useEffect, useRef } from 'react';
import Navbar from '../components/navbar.jsx';
import './Upload.css';
import { API_URL } from '../config.js';

function Upload() {
    const [title, setTitle] = useState('');
    const [artist, setArtist] = useState('');
    const [genre, setGenre] = useState('');
    const [audioFile, setAudioFile] = useState(null);
    const [releaseDate, setReleaseDate] = useState('');
    const [previewUrl, setPreviewUrl] = useState('');
    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState('');
    const [duration, setDuration] = useState(0);
    const [cover, setCover] = useState(null);
    const coverInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const fileInputRef = useRef(null);

    useEffect(() => {
        document.title = 'SoundWave | Upload';
    }, []);

    useEffect(() => {
        if (!audioFile) {
            setPreviewUrl('');
            return;
        }

        const url = URL.createObjectURL(audioFile);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [audioFile]);

    function handleFileChange(event) {
        const file = event.target.files[0];

        setSuccess('');
        setAudioFile(null);
        setDuration(0);

        setErrors((previous) => ({
            ...previous,
            audioFile: ''
        }));

        if (!file) return;

        const name = file.name.toLowerCase();
        
        if (!name.endsWith('.mp3') && !name.endsWith('.wav')){
            setErrors((previous) => ({
                ...previous,
                audioFile: 'Please select an MP3/WAV audio file.'
            }));

            event.target.value = '';
            return;
        }

        if (file.size > 20 * 1024 * 1024) {
            setErrors((previous) => ({
                ...previous,
                audioFile: 'The file must be smaller than 20 MB.'
            }));

            event.target.value = '';
            return;
        }

        if (file.size === 0) {
            setErrors((previous) => ({
                ...previous,
                audioFile: 'The selected file is empty.'
            }));

            event.target.value = '';
            return;
        }

        setAudioFile(file);
    }

    function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    fileInputRef.current.files = event.dataTransfer.files;
    handleFileChange({ target: fileInputRef.current });
    }

    function validateForm() {
        const newErrors = {};

        if (!title.trim()) {
            newErrors.title = 'Song title is required.';
        } else if (title.trim().length > 100) {
            newErrors.title = 'Song title is too long.';
        }

        if (!artist.trim()) {
            newErrors.artist = 'Artist name is required.';
        } else if (artist.trim().length > 100) {
            newErrors.artist = 'Artist name is too long.';
        }

        if (!genre) {
            newErrors.genre = 'Please select a genre.';
        }

        if (!audioFile) {
            newErrors.audioFile = 'Please select an MP3/WAV file.';
        }

        if (!releaseDate){
            newErrors.releaseDate = 'Please set date of release.';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setSuccess('');

        if (!validateForm()) return;

        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('artist', artist.trim());
        formData.append('genre', genre);
        formData.append('duration', duration);
        formData.append('audio', audioFile);

        if (cover) {
            formData.append('cover', cover);
        }

        try {
            const res = await fetch(API_URL + '/songs', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            const data = await res.json();

            if (!res.ok) {
                setErrors({ audioFile: data.error });
                return;
            }

            handleReset();
            setSuccess('Song uploaded!');
        } 
        catch {
            setErrors({ audioFile: 'Could not reach the server.' });
        }
    }

    function handleReset() {
        setTitle('');
        setArtist('');
        setGenre('');
        setAudioFile(null);
        setErrors({});
        setSuccess('');
        setDuration(0);
        setCover(null);
        coverInputRef.current.value = '';

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    function formatFileSize(bytes) {
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    return (
        <div className="sw-upload-page">
            <Navbar />

            <main className="sw-upload-container">
                <h1>Upload Music</h1>

                <p className="sw-upload-subtitle">
                    Share your music with SoundWave listeners.
                </p>

                <form
                    className="sw-upload-form"
                    onSubmit={handleSubmit}
                    onChange={() => setSuccess('')}
                    noValidate
                >
                    <div className="sw-upload-heading">
                        <div className="sw-upload-icon">♫</div>

                        <div>
                            <h2>Song Information</h2>
                            <p>Enter the details of your song.</p>
                        </div>
                    </div>

                    <div className="sw-upload-field">
                        <label htmlFor="song-title">
                            Song Title *
                        </label>

                        <input
                            id="song-title"
                            type="text"
                            placeholder="Enter song title"
                            value={title}
                            maxLength={100}
                            onChange={(event) =>
                                setTitle(event.target.value)
                            }
                        />

                        {errors.title && (
                            <span className="sw-upload-error">
                                {errors.title}
                            </span>
                        )}
                    </div>

                    <div className="sw-upload-field">
                        <label htmlFor="release-date">Release Date *</label>
                        <input
                            id="release-date"
                            type="date"
                            value={releaseDate}
                            onChange={(event) => setReleaseDate(event.target.value)}
                        />

                        {errors.releaseDate && (
                            <span className="sw-upload-error">
                                {errors.releaseDate}
                            </span>
                        )}
                    </div>

                    <div className="sw-upload-field">
                        <label htmlFor="artist-name">
                            Artist Name *
                        </label>

                        <input
                            id="artist-name"
                            type="text"
                            placeholder="Enter artist name"
                            value={artist}
                            maxLength={100}
                            onChange={(event) =>
                                setArtist(event.target.value)
                            }
                        />

                        {errors.artist && (
                            <span className="sw-upload-error">
                                {errors.artist}
                            </span>
                        )}
                    </div>

                    <div className="sw-upload-field">
                        <label htmlFor="song-genre">
                            Genre *
                        </label>

                        <select
                            id="song-genre"
                            value={genre}
                            onChange={(event) =>
                                setGenre(event.target.value)
                            }
                        >
                            <option value="">Select a genre</option>
                            <option value="Pop">Pop</option>
                            <option value="Rock">Rock</option>
                            <option value="Hip-Hop">Hip-Hop</option>
                            <option value="Rap">Rap</option>
                            <option value="Jazz">Jazz</option>
                            <option value="Classical">Classical</option>
                            <option value="Electronic">Electronic</option>
                            <option value="Country">Country</option>
                            <option value="Other">Other</option>
                        </select>

                        {errors.genre && (
                            <span className="sw-upload-error">
                                {errors.genre}
                            </span>
                        )}
                    </div>

                    <div className="sw-upload-field">
                        <label htmlFor="audio-file">
                            Audio File *
                        </label>

                        <div
                            className={`sw-file-area ${isDragging ? 'sw-file-dragging' : ''}`}
                            onDragOver={(event) => {
                                event.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={(event) => {
                                if (!event.currentTarget.contains(event.relatedTarget)) {
                                    setIsDragging(false);
                                }
                            }}
                            onDrop={handleDrop}
                        >
                        <span className="sw-file-icon">♫</span>

                        <h3>Select your music file</h3>

                        <p>MP3/WAV format. Maximum 20 MB.</p>

                        <input
                                id="audio-file"
                                ref={fileInputRef}
                                type="file"
                                accept=".mp3, .wav"
                                onChange={handleFileChange}
                            />
                        </div>

                        {errors.audioFile && (
                            <span className="sw-upload-error">
                                {errors.audioFile}
                            </span>
                        )}
                    </div>

                    <div className="sw-upload-field">
                        <label htmlFor="cover-file">Cover Image</label>
                        <input
                            id="cover-file"
                            ref={coverInputRef}
                            type="file"
                            accept=".jpg,.jpeg,.png"
                            onChange={(event) => setCover(event.target.files[0] || null)}
                        />
                    </div>

                    {audioFile && (
                        <div className="sw-audio-preview">
                            <h3>Audio Preview</h3>

                            <p>{audioFile.name}</p>

                            <p>
                                File size: {
                                    formatFileSize(audioFile.size)
                                }
                            </p>

                            {previewUrl && (
                                <audio
                                    controls
                                    onLoadedMetadata={(event) =>
                                        setDuration(event.currentTarget.duration)
                                    }
                                    src={previewUrl}
                                />
                            )}
                        </div>
                    )}

                    {success && (
                        <div
                            className="sw-upload-success"
                            role="status"
                        >
                            {success}
                        </div>
                    )}

                    <div className="sw-upload-actions">
                        <button
                            type="button"
                            className="sw-reset-button"
                            onClick={handleReset}
                        >
                            Reset
                        </button>

                        <button
                            type="submit"
                            className="sw-upload-button"
                        >
                            Upload Song
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}

export default Upload;