import './Login.css'
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../config.js';

function Login() {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'SoundWave|Log in';
    }, []);

     async function handleSubmit(e) {
        e.preventDefault(); // stop the page reload
        setError('');

        if (!identifier.trim() || !password) {
            setError('Please fill in both fields.');
            return;
        }

        try {
        const res = await fetch(API_URL + '/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier, password }),
        });
        
        const data = await res.json();

        if (!res.ok) {
            setError(data.error || 'Login failed.');
            return;
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/');

        } catch {
            setError('Could not reach the server.');
        }
    }

    return (
        <div className="Login">

            <img src="/logo.png" alt="" width="64" height="64" />

            <h1>SoundWave</h1>
            <h2>Log in to continue</h2>

            <form id="loginForm" onSubmit={handleSubmit} noValidate>
                <label htmlFor="identifier">Email or username</label>
                <input type="text" id="identifier" name="identifier" autoComplete="username" placeholder="Email or username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />

                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />

                {error && <p role="alert">{error}</p>}

                <button type="submit">Log in</button>
            </form> 

            <p>Don't have an account? <Link to="/signup">Sign up</Link></p>    
        </div>
  )
};

// This lets other files import Login
export default Login;