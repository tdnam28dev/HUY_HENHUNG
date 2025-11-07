const mongoose = require('mongoose');

const DeviceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String },
  deviceId: { type: String, required: true, unique: true },
  type: { type: String, enum: ['door', 'gate', 'turnstile'], default: 'door' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }
});

module.exports = mongoose.model('Device', DeviceSchema);