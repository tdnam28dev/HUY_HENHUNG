const User = require('../models/User');
const Attendance = require('../models/Attendance');
const dayjs = require('dayjs');

async function markAbsentsForToday() {
  const today = dayjs().startOf('day').toDate();
  const users = await User.find({});
  for (const user of users) {
    const exists = await Attendance.findOne({ user: user._id, date: today });
    if (!exists) {
      await Attendance.create({
        user: user._id,
        date: today,
        status: 'absent',
        checkIn: null,
        checkOut: null
      });
    }
  }
}

module.exports = { markAbsentsForToday };