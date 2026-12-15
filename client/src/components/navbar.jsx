import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './navbar.css';

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const navigate = useNavigate();

    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setMenuOpen(false);
        navigate('/login', { replace: true });
    }
    return (
        <nav className="sw-navbar">
            <div className="sw-navbar-left">
                <button
                    className="sw-menu-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    ☰
                </button>

                <Link to="/" className="sw-logo">
                    <img src="/logo.png" alt="photo is missing" />
                    SoundWave
                </Link>
            </div>

            <div className="sw-navbar-right">
                <Link to="/profile">Profile</Link>
            </div>

            {menuOpen && (
                <div className="sw-side-menu">
                    <Link to="/" onClick={() => setMenuOpen(false)}>
                        Home
                    </Link>

                    <Link to="/profile" onClick={() => setMenuOpen(false)}>
                        Profile
                    </Link>

                    <Link to="/upload" onClick={() => setMenuOpen(false)}>
                        Upload Music
                    </Link>

                    <button onClick={handleLogout}>
                        Log out
                    </button>
                </div>
            )}
        </nav>
    );
}

export default Navbar;