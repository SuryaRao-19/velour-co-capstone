require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`VELOUR.CO API running on http://localhost:${PORT}`);
  });
};

start().catch((err) => {
  console.error('Server startup failed:', err.message);
  process.exit(1);
});
