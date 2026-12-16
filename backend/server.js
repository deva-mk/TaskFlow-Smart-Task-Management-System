require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const { connectDB, disconnectDB } = require('./config/db');
const { createApp } = require('./app');
const { setupSocketIO } = require('./socket/socketHandler');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const app = createApp();
  const server = http.createServer(app);

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  setupSocketIO(io);
  app.set('io', io);

  server.listen(PORT, () => {
    console.log(`TASKFLOW Server running on http://localhost:${PORT}`);
  });

  const gracefulShutdown = async () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', gracefulShutdown);
  process.on('SIGTERM', gracefulShutdown);
};

startServer().catch((err) => {
  console.error('Failed to start TASKFLOW server:', err.message);
  process.exit(1);
});
