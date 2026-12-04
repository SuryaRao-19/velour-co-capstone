const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/velour_commerce_db';
  return mongoose.connect(uri);
};

module.exports = connectDB;
