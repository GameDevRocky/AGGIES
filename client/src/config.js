const getApiUrl = () => {
  if (import.meta.env.MODE === 'development') {
    return 'http://localhost:5000';
  }
  return import.meta.env.VITE_API_URL;
};

export const API_URL = getApiUrl();