const mongoose = require('mongoose');
const env = require('./config/env');
const app = require('./app');
const { connectDB } = require('./config/db');

async function start() {
  try {
    await connectDB(env.mongoUri);

    // Callback-style connection events complement the awaited promise above.
    mongoose.connection.on('disconnected', () => {
      // eslint-disable-next-line no-console
      console.warn('[db] MongoDB disconnected');
    });
    mongoose.connection.on('reconnected', () => {
      // eslint-disable-next-line no-console
      console.log('[db] MongoDB reconnected');
    });

    console.log(`[db] MongoDB connected: ${mongoose.connection.name}`);

    const server = app.listen(env.port, '127.0.0.1', () => {
      console.log(`[api] Fast Type API listening on http://127.0.0.1:${env.port}`);
    });

    const shutdown = (signal) => {
      console.log(`\n[api] ${signal} received, closing server`);
      server.close(() => {
        mongoose.connection.close(false).then(() => process.exit(0));
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[api] Failed to start:', err.message);
    process.exit(1);
  }
}

process.on('unhandledRejection', (err) => {
  console.error('[api] Unhandled rejection:', err);
});

start();
