module.exports = (err, _req, res, _next) => {
  console.error(err);
  const status = err.name === "ValidationError" || err.name === "CastError"
    ? 400
    : err.code === 11000
      ? 409
      : 500;
  res.status(status).json({ message: err.message || "Something went wrong on the server." });
};
