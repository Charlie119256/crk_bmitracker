// Global error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let error = {
    success: false,
    message: 'Internal Server Error',
    statusCode: 500
  };

  // MySQL errors
  if (err.code) {
    switch (err.code) {
      case 'ER_DUP_ENTRY':
        error.message = 'Duplicate entry. This record already exists.';
        error.statusCode = 409;
        break;
      case 'ER_NO_REFERENCED_ROW_2':
        error.message = 'Referenced record does not exist.';
        error.statusCode = 400;
        break;
      case 'ER_ROW_IS_REFERENCED_2':
        error.message = 'Cannot delete record. It is referenced by other records.';
        error.statusCode = 400;
        break;
      case 'ER_BAD_FIELD_ERROR':
        error.message = 'Invalid field name.';
        error.statusCode = 400;
        break;
      case 'ER_PARSE_ERROR':
        error.message = 'Database query error.';
        error.statusCode = 500;
        break;
      case 'ECONNREFUSED':
        error.message = 'Database connection failed.';
        error.statusCode = 503;
        break;
      case 'ER_ACCESS_DENIED_ERROR':
        error.message = 'Database access denied.';
        error.statusCode = 503;
        break;
      default:
        error.message = 'Database error occurred.';
        error.statusCode = 500;
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.message = 'Invalid token.';
    error.statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    error.message = 'Token expired.';
    error.statusCode = 401;
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    error.message = 'Validation failed.';
    error.statusCode = 400;
  }

  // Cast errors (invalid ObjectId, etc.)
  if (err.name === 'CastError') {
    error.message = 'Invalid ID format.';
    error.statusCode = 400;
  }

  // Custom application errors
  if (err.statusCode) {
    error.statusCode = err.statusCode;
    error.message = err.message;
  }

  // Development vs Production error responses
  const response = {
    success: false,
    message: error.message
  };

  // Include error details in development
  if (process.env.NODE_ENV === 'development') {
    response.error = {
      message: err.message,
      stack: err.stack,
      code: err.code
    };
  }

  res.status(error.statusCode).json(response);
};

// 404 handler for undefined routes
const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  notFound,
  asyncHandler
};
