import { Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react'

import Login from './components/Login.jsx';
import Signup from './components/Signup.jsx';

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
