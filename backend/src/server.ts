import app from './app';
import dotenv from 'dotenv';

dotenv.config();

const PORT = parseInt(process.env.PORT || '5000');

const server = app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════╗
║  Junaid Jamshed Employment Portal - Backend API     ║
║  Running on port ${PORT}                               ║
║  Environment: ${(process.env.NODE_ENV || 'development').padEnd(30)}║
║  Health: http://localhost:${PORT}/api/health           ║
╚══════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default server;
