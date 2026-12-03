function createError(status, message) {
  return { status, message, isAppError: true };
}

module.exports = { createError };
