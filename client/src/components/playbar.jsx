import { useRef, useState, useEffect } from 'react';
import './playbar.css';

function Playbar({ song }) {
    const audioRef = useRef(null);
    const coverDialogRef = useRef(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(70);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [speed, setSpeed] = useState(1);

    // When the song is cleared (it was deleted), stop the audio.
    // Removing the src alone does not stop an <audio> that is already playing.
    useEffect(() => {
        const audio = audioRef.current;

        if (audio && !song?.url) {
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
        }
    }, [song?.url]);

    async function togglePlay() {
        const audio = audioRef.current;

        if (!audio || !song?.url) return;

        if (audio.paused) {
            try {
                await audio.play();
            } catch (error) {
                console.error('Unable to play audio:', error);
            }
        } else {
            audio.pause();
        }
    }

    function changeVolume(event) {
        const value = Number(event.target.value);
        setVolume(value);

        if (audioRef.current) {
            audioRef.current.volume = value / 100;
        }
    }

    function changeSpeed(event) {
    const value = Number(event.target.value);
    setSpeed(value);

    if (audioRef.current) {
        audioRef.current.playbackRate = value;
        }
    }

    function changeSpeed(event) {
    const value = Number(event.target.value);
    setSpeed(value);
    audioRef.current.preservesPitch = false;
    audioRef.current.playbackRate = value;
    }

    function changeProgress(event) {
        const value = Number(event.target.value);

        if (audioRef.current && duration > 0) {
            audioRef.current.currentTime = value;
            setCurrentTime(value);
        }
    }

    function formatTime(seconds) {
        if (!Number.isFinite(seconds)) return '0:00';

        const minutes = Math.floor(seconds / 60);
        const remaining = Math.floor(seconds % 60);

        return `${minutes}:${String(remaining).padStart(2, '0')}`;
    }

    return (
        <footer className="sw-playbar">
            <audio
                ref={audioRef}
                src={song?.url}
                autoPlay
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                onTimeUpdate={(event) =>
                    setCurrentTime(event.currentTarget.currentTime)
                }
                onLoadedMetadata={(event) => {
                    event.currentTarget.playbackRate = speed;
                    event.currentTarget.preservesPitch = false;
                    setDuration(event.currentTarget.duration);
                    event.currentTarget.volume = volume / 100;
                    event.currentTarget.playbackRate = 1;
                    setSpeed(1);
                }}
                onEmptied={() => {
                    setCurrentTime(0);
                    setDuration(0);
                    setIsPlaying(false);
                }}
            />

                        <div className="sw-song-info">
                <button
                    className="sw-cover-button"
                    onClick={() => coverDialogRef.current.showModal()}
                    disabled={!song?.cover}
                    aria-label="Open cover image"
                >
                    {song?.cover ? (
                        <img src={song.cover} alt="" className="sw-song-cover" />
                    ) : (
                        <div className="sw-song-cover">♫</div>
                    )}
                </button>
                <div>
                    <strong>
                        {song?.title || 'No song selected'}
                    </strong>
                    <p>{song?.artist || 'Unknown artist'}</p>
                </div>
            </div>

            <div className="sw-player-center">
                <div className="sw-player-controls">
                    <button
                        disabled={!song?.url}
                        aria-label="Restart song"
                        onClick={() => {
                            audioRef.current.currentTime = 0;
                        }}
                    >
                        ⏮
                    </button>

                    <button
                        className="sw-play-button"
                        onClick={togglePlay}
                        disabled={!song?.url}
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                        {isPlaying ? '❚❚' : '▶'}
                    </button>
                </div>

                <div className="sw-song-progress">
                    <span>{formatTime(currentTime)}</span>

                    <input
                        type="range"
                        min="0"
                        max={duration || 0}
                        step="0.1"
                        value={currentTime}
                        onChange={changeProgress}
                        disabled={!duration}
                        aria-label="Song progress"
                    />

                    <span>{formatTime(duration)}</span>
                </div>
            </div>

            <div className="sw-volume-control">

                <span>{speed.toFixed(2)}x</span>
                <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.01"
                    value={speed}
                    onChange={changeSpeed}
                    aria-label="Playback speed"
                />

                <span>🔊</span>

                <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={changeVolume}
                    aria-label="Volume"
                />

                <span>{volume}%</span>
            </div>
            <dialog
                ref={coverDialogRef}
                className="sw-cover-dialog"
                onClick={(event) => {
                    if (event.target.tagName !== 'IMG') {
                        coverDialogRef.current.close();
                    }
                }}
            >
                {song?.cover && (
                    <img src={song.cover} alt={`Cover of ${song.title}`} />
                )}
            </dialog>
        </footer>
    );
}

export default Playbar;