const BaseError = require("./BaseError");

class ValidationError extends BaseError {
  constructor(message = "Validation failed", details = null) {
    super(message, 400, details);
  }
}

module.exports = ValidationError;
