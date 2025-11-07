const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: { type: String},
  name: { type: String, required: true },
  employeeId: { type: String, required: true, unique: true },
  cardNumber: { type: String, unique: true, sparse: true },
  isActive: { type: Boolean, default: true, index: true },
  role: { type: String, enum: ['admin', 'employee', 'manager'], default: 'employee' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);