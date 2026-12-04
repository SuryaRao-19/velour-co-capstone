const mongoose = require('mongoose');
const app = require('../server/app');

let cachedPromise = null;

async function ensureDatabaseConnection() {
  if (mongoose.connection.readyState === 1) return;

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI environment variable is not configured on Vercel.');
  }

  if (!cachedPromise) {
    cachedPromise = mongoose.connect(uri, { bufferCommands: false }).catch((err) => {
      cachedPromise = null;
      throw err;
    });
  }

  await cachedPromise;
}

module.exports = async (req, res) => {
  try {
    if (req.url !== '/api/health') {
      await ensureDatabaseConnection();
    }
    return app(req, res);
  } catch (err) {
    return res.status(503).json({
      message: err.message || 'Database connection unavailable',
    });
  }
};
