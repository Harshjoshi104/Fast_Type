const mongoose = require('mongoose');

/**
 * Connect to MongoDB.
 * Returns a promise (used with async/await in the server) and also exposes
 * connection events as callbacks so both async styles from the syllabus
 * are demonstrated in one place.
 */
function connectDB(uri) {
  return new Promise((resolve, reject) => {
    mongoose.connection.on('connected', () => resolve(mongoose.connection));
    mongoose.connection.on('error', (err) => reject(err));
    mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }).catch(reject);
  });
}

function disconnectDB() {
  return mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
