const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/user');
const Session = require('../models/session');
const HttpError = require('../utils/HttpError');

// Only the hash is stored, so a database leak does not expose usable tokens
const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');

async function createTokens(user) {
  const refreshToken = crypto.randomBytes(40).toString('hex');
  const session = await Session.create({
    userId: user._id,
    tokenHash: hash(refreshToken),
    expiresAt: new Date(Date.now() + env.sessionDays * 24 * 60 * 60 * 1000),
  });
  const accessToken = jwt.sign(
    { userId: user.id, role: user.role, sessionId: session.id },
    env.jwtSecret,
    { expiresIn: env.accessTtl },
  );
  return { accessToken, refreshToken };
}

exports.register = async ({ name, email, password }) => {
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters');
  }
  const passwordHash = await bcrypt.hash(password, 10); //to make it fast and not waste time 
  const user = await User.create({ name, email, passwordHash });
  return { id: user.id, name: user.name, email: user.email };
};

exports.login = async ({ email, password }) => {
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError(400, 'Email and password are required');
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid credentials');
  }
  return createTokens(user);
};

// Rotation: each refresh token works only once
exports.refresh = async (refreshToken) => {
  const session = await Session.findOneAndDelete({
    tokenHash: hash(String(refreshToken)),
    expiresAt: { $gt: new Date() },
  });
  const user = session && (await User.findById(session.userId));
  if (!user) throw new HttpError(401, 'Invalid or expired refresh token');
  return createTokens(user);
};

exports.logout = (sessionId) => Session.findByIdAndDelete(sessionId);

exports.verifyAccessToken = async (token) => {
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
  // Checking the session makes logout take effect immediately
  if (!(await Session.exists({ _id: payload.sessionId }))) {
    throw new HttpError(401, 'Session has ended');
  }
  return payload;
};
