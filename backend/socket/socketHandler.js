const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Configure Socket.IO with strict JWT authentication and per-user room isolation.
 */
const setupSocketIO = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('_id name email role');
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (_error) {
      next(new Error('Invalid or expired socket token'));
    }
  });

  io.on('connection', (socket) => {
    const room = `user:${socket.user._id}`;
    socket.join(room);

    socket.on('disconnect', () => {
      socket.leave(room);
    });
  });
};

module.exports = { setupSocketIO };
