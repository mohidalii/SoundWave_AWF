import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../config.js';
import './Login.css';

function Signup() {

    const navigate = useNavigate();
    const [form, setForm] = useState({
        username: '',
        email: '',
        displayName: '',
        password: '',
        confirmPassword: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        document.title = 'SoundWave | Sign up';
    }, []);

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    // validation rules
    function validate() {
        const { username, email, password, confirmPassword } = form;
        if (!username.trim() || !email.trim() || !password) {
            return 'Username, email and password are required.';
        }
        if (username.length < 3 || username.length > 50){
            return 'Username must be 3 to 50 characters.';
        } 
        if (!/^\S+@\S+\.\S+$/.test(email)){
            return 'Please enter a valid email.';
        } 
        if (password.trim().length < 8){
            return 'Password must be at least 8 characters.';
        } 
        if (password !== confirmPassword){
            return 'Passwords do not match.';
        } 
        return '';
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        const problem = validate();
        if (problem) {
        setError(problem);
        return;
        }

        setLoading(true);
        try {
        const res = await fetch(API_URL + '/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
            username: form.username.trim(),
            email: form.email.trim(),
            displayName: form.displayName.trim() || undefined,
            password: form.password,
            }),
        });
        const data = await res.json();

        if (!res.ok) {
            setError(data.error || 'Sign up failed.');
            return;
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/');
        } catch(err) {
            console.error('Signup request failed:', err);
            setError('Could not reach the server.');
        } finally {
        setLoading(false);
        }
    }

    return (
    <div className="Signup">
      <h1>SoundWave</h1>
      <h2>Create your account and jam out </h2>

      <form id="signupForm" onSubmit={handleSubmit} noValidate>
        <label htmlFor="username">Username</label>
        <input type="text" id="username" name="username" autoComplete="username" placeholder="Username" value={form.username} onChange={handleChange} required />

        <label htmlFor="email">Email</label>
        <input type="email" id="email" name="email" autoComplete="email" placeholder="Email" value={form.email} onChange={handleChange} required />

        <label htmlFor="displayName">Display name (optional)</label>
        <input type="text" id="displayName" name="displayName" autoComplete="nickname" placeholder="Display name" value={form.displayName} onChange={handleChange}/>

        <label htmlFor="password">Password</label>
        <input type="password" id="password" name="password" autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={handleChange} required />

        <label htmlFor="confirmPassword">Confirm password</label>
        <input type="password" id="confirmPassword" name="confirmPassword" autoComplete="new-password" placeholder="Repeat your password" value={form.confirmPassword} onChange={handleChange}required/>

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign up'}
        </button>
      </form>

      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}

export default Signup;