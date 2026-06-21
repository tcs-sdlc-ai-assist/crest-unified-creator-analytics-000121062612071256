/**
 * Validate an email address.
 * @param {string} email - The email address to validate
 * @returns {string|null} Error message string, or null if valid
 */
export function validateEmail(email) {
  if (!email || typeof email !== 'string' || email.trim() === '') {
    return 'Email is required';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    return 'Please enter a valid email address';
  }

  return null;
}

/**
 * Validate a password meets minimum requirements.
 * @param {string} password - The password to validate
 * @returns {string|null} Error message string, or null if valid
 */
export function validatePassword(password) {
  if (!password || typeof password !== 'string' || password === '') {
    return 'Password is required';
  }

  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }

  return null;
}

/**
 * Validate that a value is not empty, null, or undefined.
 * @param {*} value - The value to check
 * @param {string} fieldName - The human-readable field name for the error message
 * @returns {string|null} Error message string, or null if valid
 */
export function validateRequired(value, fieldName) {
  if (value == null || (typeof value === 'string' && value.trim() === '')) {
    return `${fieldName} is required`;
  }

  return null;
}

/**
 * Validate that two passwords match.
 * @param {string} password - The original password
 * @param {string} confirmPassword - The confirmation password
 * @returns {string|null} Error message string, or null if they match
 */
export function validatePasswordMatch(password, confirmPassword) {
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }

  return null;
}

/**
 * Validate a URL format. Optional field — returns null if the value is empty.
 * @param {string} url - The URL string to validate
 * @returns {string|null} Error message string, or null if valid or empty
 */
export function validateUrl(url) {
  if (!url || (typeof url === 'string' && url.trim() === '')) {
    return null;
  }

  try {
    new URL(url);
    return null;
  } catch {
    return 'Please enter a valid URL';
  }
}

/**
 * Validate that a start date is before an end date.
 * @param {string|Date} startDate - The start date
 * @param {string|Date} endDate - The end date
 * @returns {string|null} Error message string, or null if valid
 */
export function validateDateRange(startDate, endDate) {
  if (!startDate || !endDate) {
    return 'Both start and end dates are required';
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime())) {
    return 'Start date is invalid';
  }

  if (isNaN(end.getTime())) {
    return 'End date is invalid';
  }

  if (start >= end) {
    return 'Start date must be before end date';
  }

  return null;
}

/**
 * Validate that a value is a positive number (greater than zero).
 * @param {*} value - The value to validate
 * @param {string} fieldName - The human-readable field name for the error message
 * @returns {string|null} Error message string, or null if valid
 */
export function validatePositiveNumber(value, fieldName) {
  const num = Number(value);

  if (value == null || value === '' || isNaN(num)) {
    return `${fieldName} must be a number`;
  }

  if (num <= 0) {
    return `${fieldName} must be greater than 0`;
  }

  return null;
}

/**
 * Validate a form by running each field through its assigned validators.
 * @param {Array<{name: string, value: *, validators: Array<function>}>} fields
 *   An array of field descriptors. Each descriptor has:
 *   - name: the field key used in the returned errors object
 *   - value: the current value of the field
 *   - validators: an array of validator functions that receive the value
 *     and return an error string or null
 * @returns {Object.<string, string>} An object mapping field names to the first
 *   error message encountered, or an empty object if all fields pass validation
 */
export function validateForm(fields) {
  const errors = {};

  for (const field of fields) {
    const { name, value, validators } = field;

    for (const validator of validators) {
      const error = validator(value);

      if (error) {
        errors[name] = error;
        break;
      }
    }
  }

  return errors;
}
