// src/utils/imageUtils.js

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';
const SERVER_ROOT_URL = API_BASE_URL.replace('/api', '');

/**
 * Returns a fully qualified URL for an image path returned by the backend.
 *
 * @param {string} imagePath - The relative or absolute image path/URL.
 * @param {string} fallbackUrl - The fallback URL to use if imagePath is invalid.
 * @returns {string} The fully qualified image URL.
 */
export const getImageUrl = (imagePath, fallbackUrl = '') => {
    if (!imagePath) return fallbackUrl;

    if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:image')) {
        return imagePath;
    }

    const formattedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    return `${SERVER_ROOT_URL}${formattedPath}`;
};
