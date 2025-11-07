const mongoose = require('mongoose');

const AccessLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  accessType: { type: String, enum: ['in', 'out'], required: true },
  timestamp: { type: Date, default: Date.now },
  cardNumber: { type: String, required: true },
  isGuest: { type: Boolean, default: false },
  status: { type: String, enum: ['accepted', 'rejected'], required: true },
});

module.exports = mongoose.model('AccessLog', AccessLogSchema);