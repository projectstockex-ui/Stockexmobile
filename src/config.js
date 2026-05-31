// API Configuration
import { API_BASE_URL as ENV_API_BASE_URL, WEB_CLIENT_URL as ENV_WEB_CLIENT_URL } from '@env';

// Backend API (same as web axios base)
export const API_BASE_URL = ENV_API_BASE_URL || 'https://stockex.com';
export const API_URL = `${API_BASE_URL}/api`;

// Web client URL for Games WebView (Vite dev server or production site)
export const WEB_CLIENT_URL = ENV_WEB_CLIENT_URL || 'https://stockex.com';

// Local dev .env example:
// API_BASE_URL=http://YOUR_LOCAL_IP:5001
// WEB_CLIENT_URL=http://YOUR_LOCAL_IP:5173  (run: cd client && npm run dev — Vite port 5173)
