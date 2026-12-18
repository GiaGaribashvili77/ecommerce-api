const authService = require('../services/auth');
const HttpError = require('../utils/HttpError');

exports.auth = async (req, res, next) => {
  const [scheme, token] = (req.get('Authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'No token provided');
  req.user = await authService.verifyAccessToken(token);
  next();
};

exports.adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') throw new HttpError(403, 'Admin only');
  next();
};
