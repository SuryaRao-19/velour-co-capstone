const jwt = require('jsonwebtoken');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'velour_co_dev_secret', {
    expiresIn: '7d',
  });

module.exports = generateToken;
