const esLocal = typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const environment = {
  production: !esLocal,
  apiUrl: esLocal
    ? 'http://localhost:8081/api'
    : 'https://saboriq-backend.onrender.com/api'
};