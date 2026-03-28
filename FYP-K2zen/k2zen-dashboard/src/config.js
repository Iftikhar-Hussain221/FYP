export const config = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  APP_NAME: 'K2Zen Adventure',
  APP_VERSION: '1.0.0',
  CURRENCY: 'PKR',
  DATE_FORMAT: 'DD/MM/YYYY',
  TIME_FORMAT: 'HH:mm',
  PAGINATION_LIMIT: 10,
  WEBSITE_URL: import.meta.env.VITE_WEBSITE_URL || 'http://localhost:5173',
};