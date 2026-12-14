import './songcard.css';

function Songcard({
    song,
    onSelect,
    isSelected,
    isFavourite,
    onToggleFavourite
}) {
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
            </div>
        </div>
    );
}

export default Songcard;