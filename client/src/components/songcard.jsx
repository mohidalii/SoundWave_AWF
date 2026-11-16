// songcard css file
import './SongCard.css'

// placeholder title, artist and duration
function SongCard({ title, artist, duration }) {
  return (
    <div className="song-card">
      <h3>{title}</h3>
      <p>{artist}</p>
      <p>{duration}</p>
    </div>
  )
}

// This lets other files import SongCard
export default SongCard