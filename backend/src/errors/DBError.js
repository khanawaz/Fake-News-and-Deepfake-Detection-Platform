const BaseError = require("./BaseError");

class DBError extends BaseError {
  constructor(message = "Database operation failed", details = null) {
    super(message, 500, details);
  }
}

module.exports = DBError;
