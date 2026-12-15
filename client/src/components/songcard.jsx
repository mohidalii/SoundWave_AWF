import { useState, useEffect, useRef } from 'react';
import './songcard.css';

function Songcard({
    song,
    onSelect,
    isSelected,
    isFavourite,
    onToggleFavourite,
    canEdit,
    onEdit,
    onDelete
}) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    // Close the ⋯ menu when clicking anywhere outside it
    useEffect(() => {
        if (!menuOpen) {
            return;
        }

        function handleClick(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [menuOpen]);

    return (
        <div
            className={`sw-song-card ${
                isSelected ? 'sw-selected-song' : ''
            }`}
        >
            <button
                className="sw-card-cover"
                onClick={() => onSelect(song)}
                aria-label={`Select ${song.title}`}
            >
                {song.cover ? (
                    <img src={song.cover} alt="" className="sw-card-image" />
                ):(
                    <span>♫</span>
                )}
                <span className="sw-card-play">▶</span>
            </button>

            <div className="sw-card-details">
                <div className="sw-card-text">
                    <h3>{song.title}</h3>
                    <p>{song.artist}</p>
                </div>

                <button
                    className={`sw-favourite-button ${
                        isFavourite ? 'sw-favourite-active' : ''
                    }`}
                    onClick={() => onToggleFavourite(song.id)}
                    aria-label={
                        isFavourite
                            ? 'Remove from favourites'
                            : 'Add to favourites'
                    }
                    aria-pressed={isFavourite}
                    title={
                        isFavourite
                            ? 'Remove from favourites'
                            : 'Add to favourites'
                    }
                >
                    {isFavourite ? '♥' : '♡'}
                </button>

                {/* The ⋯ menu only shows on songs this user uploaded */}
                {canEdit && (
                    <div className="sw-card-menu" ref={menuRef}>
                        <button
                            className="sw-card-menu-button"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label={`More options for ${song.title}`}
                            aria-haspopup="menu"
                            aria-expanded={menuOpen}
                            title="More options"
                        >
                            ⋯
                        </button>

                        {menuOpen && (
                            <div className="sw-card-menu-list" role="menu">
                                <button
                                    role="menuitem"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        onEdit(song);
                                    }}
                                >
                                    Edit
                                </button>
                                <button
                                    role="menuitem"
                                    className="sw-card-menu-delete"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        onDelete(song);
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

        </div>
    );
}

export default Songcard;