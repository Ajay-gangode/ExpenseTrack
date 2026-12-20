require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Remove "user:password@" from any message before logging it.
const redact = (text) => String(text).replace(/\/\/[^@\s/]+@/g, '//<redacted>@');

async function start() {
  try {
    await connectDB(process.env.MONGODB_URI);
  } catch (err) {
    console.error(`MongoDB connection failed: ${redact(err.message)}`);
    console.error('Check MONGODB_URI in server/.env and the Network Access list in Atlas.');
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}/api`);
  });

  const shutdown = () => {
    console.log('Shutting down...');
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
