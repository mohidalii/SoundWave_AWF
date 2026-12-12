import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './Pages/Login.jsx';
import Signup from './Pages/Signup.jsx';
import Profile from './Pages/Profile.jsx';
import Navbar from './components/navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/signup" element={<Signup />} />

            <Route path="/" element={
                <ProtectedRoute>
                    <Navbar />
                    <div style={{ padding: '30px' }}>
                        <h1>Welcome to SoundWave</h1>
                        <p>Discover and enjoy your music.</p>
                    </div>
                </ProtectedRoute>
            } />

            <Route path="/profile" element={
                <ProtectedRoute>
                    <Profile />
                </ProtectedRoute>
            } />

            <Route path="*" element={
                <Navigate to="/" replace />
            } />
        </Routes>
    );
}

export default App;