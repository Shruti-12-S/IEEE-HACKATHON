export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "identifier"} format`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    message = `Duplicate ${field}: record already exists`;
  }

  const isProd = process.env.NODE_ENV === "production";
  if (statusCode >= 500 && isProd) {
    console.error("[errorHandler]", err);
    message = "Internal server error";
  }

  res.status(statusCode).json({
    message,
    stack: isProd ? undefined : err.stack
  });
};
