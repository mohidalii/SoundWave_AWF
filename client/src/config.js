/*
* FILE : config.js
* PROJECT : Final Project frontend
* DESCRIPTION :
* Stores the backend server address in one place.
* Uses VITE_API_URL when it is set (deployed site),
* otherwise falls back to the local server.
*/

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';