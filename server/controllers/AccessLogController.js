const AccessLog = require('../models/AccessLog');

exports.getAllAccessLogs = async (req, res) => {
  try {
    const logs = await AccessLog.find().populate('user');
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAccessLogById = async (req, res) => {
  try {
    const log = await AccessLog.findById(req.params.id).populate('user device');
    if (!log) return res.status(404).json({ error: 'AccessLog not found' });
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const User = require('../models/User');

exports.createAccessLog = async (req, res) => {
  try {
    // Nhận mã thẻ từ request
    const { cardNumber, accessType, timestamp, ...logData } = req.body;
    let userId = logData.user;
    // Nếu có cardNumber thì tìm user theo mã thẻ
    if (cardNumber) {
      const user = await User.findOne({ cardNumber });
      if (user) {
        userId = user._id;
      } else {
        userId = undefined;
      }
    }
    const logObj = { ...logData, cardNumber, accessType, timestamp };
    if (userId) logObj.user = userId;
    const log = new AccessLog(logObj);
    await log.save();

    // Nếu có user thì xử lý chấm công
    if (userId) {
      const Attendance = require('../models/Attendance');
      // Xác định ngày hiện tại
      const now = timestamp ? new Date(timestamp) : new Date();
      const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

      let attendance = await Attendance.findOne({
        user: userId,
        date: { $gte: dayStart, $lt: dayEnd }
      });

      if (accessType === 'in') {
        // Xác định status cho lần checkin đầu tiên trong ngày
        let status = 'present';
        const checkinHour = now.getHours();
        const checkinMinute = now.getMinutes();
        const checkinTime = checkinHour * 60 + checkinMinute;
        const standardTime = 8 * 60 + 30; // 8:30 sáng = 510 phút
        if (checkinTime < standardTime) status = 'early';
        else if (checkinTime > standardTime) status = 'late';
        else status = 'present';

        if (!attendance) {
          // Tạo mới nếu chưa có
          attendance = new Attendance({
            user: userId,
            date: dayStart,
            checkIns: [now],
            checkInLast: now,
            status
          });
        } else {
          // Nếu đã có thì thêm vào checkIns, không đổi status
          attendance.checkIns.push(now);
          attendance.checkInLast = now;
        }
        await attendance.save();
      }
    }

    res.status(201).json(log);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateAccessLog = async (req, res) => {
  try {
    const log = await AccessLog.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!log) return res.status(404).json({ error: 'AccessLog not found' });
    res.json(log);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteAccessLog = async (req, res) => {
  try {
    const log = await AccessLog.findByIdAndDelete(req.params.id);
    if (!log) return res.status(404).json({ error: 'AccessLog not found' });
    res.json({ message: 'AccessLog deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
