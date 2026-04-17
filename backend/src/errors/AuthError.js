const BaseError = require("./BaseError");

class AuthError extends BaseError {
  constructor(message = "Authentication failed", statusCode = 401, details = null) {
    super(message, statusCode, details);
  }
}

module.exports = AuthError;
