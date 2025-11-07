const mongoose = require('mongoose');


const AttendanceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  checkIns: [{ type: Date }], // mảng lưu các lần quẹt thẻ vào cửa
  checkInLast: { type: Date }, // thời gian checkin cuối cùng trước khi ra
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'late', 'early'], default: 'present' },
});

module.exports = mongoose.model('Attendance', AttendanceSchema);