const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  googleId: String,
  name: String,
  email: String,
  role: {
    type: String,
    enum: ['admin', 'manager', 'engineer', 'pending'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);