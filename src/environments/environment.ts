/**
 * PRODUCTION settings (used by `npm run build`).
 *
 * useApi: false → the built app runs as a self-contained demo (data in the browser).
 * When your backend is deployed, set useApi: true and point apiUrl to it,
 * e.g. 'https://hospozone-api.onrender.com/api'.
 */
export const environment = {
  production: true,
  useApi: false,
  //apiUrl: 'http://localhost:5000/api'
   apiUrl: 'https://hospozone-backend.vercel.app/api'
};
