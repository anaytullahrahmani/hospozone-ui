/**
 * DEVELOPMENT settings (used by `npm start` / `ng serve`).
 *
 * useApi: true  → every screen reads and writes data through the Node.js API
 *                 (start it first:  cd backend && npm run dev)
 * useApi: false → offline demo mode, data lives in the browser's localStorage
 */
export const environment = {
  production: false,
  useApi: true,
  apiUrl: 'https://hospozone-backend.vercel.app/api'
};
