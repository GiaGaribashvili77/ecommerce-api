const { Server } = require('socket.io');
const authService = require('./services/auth');

module.exports = (httpServer) => {
  const io = new Server(httpServer);
  io.use(async (socket, next) => {
    try {
      socket.user = await authService.verifyAccessToken(socket.handshake.auth.token);
      next();
    } catch (err) {
      next(err);
    }
  });
  io.on('connection', (socket) => socket.join(socket.user.userId));
  return io;
};
