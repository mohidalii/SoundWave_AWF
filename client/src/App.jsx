import { Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react'

import Login from './Pages/Login.jsx';
import Signup from './Pages/Signup.jsx';

function App() {

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  )
}

export default App
