// Handle unknown routes (404 Not Found)
export const notFound = (req, res, next) => {
  const error = new Error(`Route Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error); // Pass the error down to the global error handler
};

// Global Error Handler
export const errorHandler = (err, req, res, next) => {
  // If status code is 200 but it's an error, change to 500 (Internal Server Error)
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Handle Mongoose specific errors (like invalid Object ID in URL)
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Resource not found or invalid ID format.";
  }

  // Handle Mongoose Duplicate Key Error (e.g., registering with an existing email)
  if (err.code === 11000) {
    statusCode = 400;
    message = "Duplicate field value entered. This record already exists.";
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    // Stack trace is only shown in development mode for debugging
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};
