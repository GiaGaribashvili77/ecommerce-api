// Every error ends up here (Express 5 also forwards errors from async functions)
module.exports = (err, req, res, next) => {
  let status = err.status || 500;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) status = 409;
  if (status === 500) console.error(err);

  let message = err.message;
  if (status === 409 && err.code === 11000) message = 'Already exists';
  if (status === 500) message = 'Internal server error';
  res.status(status).json({ message });
};
