/**
 * Check if a value is a valid email
 * @param {string} email 
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

/**
 * Check if a value is a valid password
 * @param {string} password 
 * @returns {boolean}
 */
export const isValidPassword = (password) => {
    return password?.length >= 8;
};

/**
 * Check if a value is required
 * @param {*} value 
 * @returns {boolean}
 */
export const isRequired = (value) => {
    return value !== null && value !== undefined && value !== '';
};
