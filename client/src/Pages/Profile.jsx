import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/navbar.jsx';
import './Profile.css';

function Profile() {
    let user = null;

    try {
        user = JSON.parse(localStorage.getItem('user'));
    } catch {
        user = null;
    }

    useEffect(() => {
        document.title = 'SoundWave | Profile';
    }, []);

    return (
        <>
            <Navbar />

            <div className="sw-profile">
                {user ? (
                    <>
                        <div className="sw-profile-header">
                            <div className="sw-profile-avatar">
                                {(user.displayName || user.username || 'U')
                                    .charAt(0).toUpperCase()}
                            </div>

                            <div>
                                <p>Profile</p>
                                <h1>{user.displayName || user.username}</h1>
                                <p>@{user.username}</p>
                            </div>
                        </div>

                        <div className="sw-profile-details">
                            <h2>Account Information</h2>

                            <div className="sw-profile-field">
                                <label>Username</label>
                                <p>{user.username}</p>
                            </div>

                            <div className="sw-profile-field">
                                <label>Display Name</label>
                                <p>{user.displayName || user.username}</p>
                            </div>

                            <div className="sw-profile-field">
                                <label>Email</label>
                                <p>{user.email}</p>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="sw-profile-details">
                        <h2>You are not logged in</h2>
                        <p>Please log in to view your profile.</p>
                        <Link to="/login">Log in</Link>
                    </div>
                )}
            </div>
        </>
    );
}

export default Profile;