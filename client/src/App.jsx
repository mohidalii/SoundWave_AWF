import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './Pages/Login.jsx';
import Signup from './Pages/Signup.jsx';
import Profile from './Pages/Profile.jsx';
import Home from './Pages/Home.jsx';
import Upload from './Pages/Upload.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PlayerLayout from './components/playerLayout.jsx';

function App() {
    return (
        <Routes>
            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/signup"
                element={<Signup />}
            />

            <Route
                element={
                    <ProtectedRoute>
                        <PlayerLayout />
                    </ProtectedRoute>
                }>
                <Route path="/" element={<Home />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/upload" element={<Upload />} />
            </Route>

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}

export default App;