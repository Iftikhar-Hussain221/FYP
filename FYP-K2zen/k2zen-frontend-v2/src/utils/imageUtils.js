// src/utils/imageUtils.js

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';
// Assuming the backend serves static files at the root, e.g. http://localhost:5002/uploads/...
// We remove '/api' from the base URL to get the server root.
const SERVER_ROOT_URL = API_BASE_URL.replace('/api', '');

/**
 * Returns a fully qualified URL for an image path returned by the backend.
 * Many backend models store relative paths like 'uploads/images/...' or '/uploads/...'.
 *
 * @param {string} imagePath - The relative or absolute image path/URL.
 * @param {string} fallbackUrl - The fallback URL to use if imagePath is invalid.
 * @returns {string} The fully qualified image URL.
 */
export const getImageUrl = (imagePath, fallbackUrl = '') => {
    if (!imagePath) return fallbackUrl;

    // If imagePath is an object (common in Mongoose subdocs), try to get the url property
    if (typeof imagePath === 'object') {
        imagePath = imagePath.url || imagePath.preview || '';
        if (!imagePath) return fallbackUrl;
    }

    // If it's already a full, valid URL (like from Cloudinary or external source)
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:image')) {
        return imagePath;
    }

    // Ensure it starts with a slash if it doesn't already to avoid malformed URLs
    const formattedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;

    return `${SERVER_ROOT_URL}${formattedPath}`;
};
