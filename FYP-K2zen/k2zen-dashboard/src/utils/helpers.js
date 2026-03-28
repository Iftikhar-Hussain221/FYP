/**
 * Get error message from error object
 * @param {Error|Object} error 
 * @returns {string}
 */
export const getErrorMessage = (error) => {
    return error.response?.data?.message || error.message || 'Something went wrong';
};

/**
 * Check if a file is an image
 * @param {File} file 
 * @returns {boolean}
 */
export const isImage = (file) => {
    return file.type.startsWith('image/');
};

/**
 * Truncate a string with ellipses
 * @param {string} str 
 * @param {number} n 
 * @returns {string}
 */
export const truncate = (str, n) => {
    return str?.length > n ? str.substr(0, n - 1) + '...' : str;
};
