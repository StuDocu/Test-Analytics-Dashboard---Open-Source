import axios from 'axios';

// Get the configured API URL from environment variable
let baseURL = process.env.REACT_APP_API_URL || '/api';

// Check if we're running in a browser and if the hostname contains 'server'
// If it does, we need to replace it with localhost for development
if (typeof window !== 'undefined' && baseURL.includes('server') && window.location.hostname !== 'server') {
  console.log('Detected server hostname in API URL while running in browser; replacing with localhost');
  baseURL = baseURL.replace('server', 'localhost');
}

console.log('API client using baseURL:', baseURL);

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
}); 