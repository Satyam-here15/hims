
export const notFound = (req, res, next) => {
  const error = new Error(
    `Route not found: ${req.originalUrl}`
  );

  error.statusCode = 404;

  next(error);
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Something went wrong";

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(", ");
  }

  // Duplicate MongoDB value
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists";
  }

  // Do not expose internal server details
  if (statusCode >= 500) {
    console.error("Internal server error:", err.name);
    message = "Internal server error";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};