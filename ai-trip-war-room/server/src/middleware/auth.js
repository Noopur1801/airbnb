const jwt = require('jsonwebtoken');

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }

  try {
    req.user = verifyAccessToken(token);
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function authenticateSocket(socket, next) {
  const token =
    socket.handshake.auth?.token ||
    (socket.handshake.headers?.authorization || '').replace(/^Bearer\s+/i, '');

  if (!token) {
    return next(new Error('UNAUTHORIZED'));
  }

  try {
    socket.user = verifyAccessToken(token);
    return next();
  } catch (err) {
    return next(new Error('INVALID_TOKEN'));
  }
}

module.exports = { verifyAccessToken, requireAuth, authenticateSocket };