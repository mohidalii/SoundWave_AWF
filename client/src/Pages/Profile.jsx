import { useEffect } from 'react';
import Navbar from '../components/navbar.jsx';
import './Profile.css';

function Profile() {
    let user = {};

    try {
        user = JSON.parse(localStorage.getItem('user')) || {};
    } catch {
        user = {};
    }

    const username = user.username || 'Unknown';
    const displayName = user.displayName || username;
    const email = user.email || 'Not available';
    const initial = displayName.charAt(0).toUpperCase();

    useEffect(() => {
        document.title = 'SoundWave | Profile';
    }, []);

    return (
        <div className="sw-profile-page">
            <Navbar />

            <main className="sw-profile-container">
                <h1>Your Profile</h1>

                <p className="sw-profile-subtitle">
                    View your SoundWave account information.
                </p>

                <section className="sw-profile-header">
                    <div className="sw-profile-avatar">
                        {initial}
                    </div>

                    <div className="sw-profile-details">
                        <span className="sw-profile-label">
                            Profile
                        </span>

                        <h2>{displayName}</h2>

                        <p>@{username}</p>
                    </div>
                </section>

                <section className="sw-account-card">
                    <h2>Account Information</h2>

                    <div className="sw-account-row">
                        <span>Username</span>
                        <p>{username}</p>
                    </div>

                    <div className="sw-account-row">
                        <span>Display Name</span>
                        <p>{displayName}</p>
                    </div>

                    <div className="sw-account-row">
                        <span>Email</span>
                        <p>{email}</p>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Profile;