const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    // if (!user.isActive) return res.status(403).json({ error: 'Tài khoản đã bị khóa hoặc vô hiệu hóa' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Sai mật khẩu' });

    // Trả về thông tin cơ bản
    const token = jwt.sign({
      id: user._id,
      username: user.username,
      name: user.name
    }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({
      token,
      id: user._id,
      username: user.username,
      name: user.name
    });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUserByCardNumber = async (req, res) => {
  try {
    const user = await User.findOne({ cardNumber: req.params.cardNumber });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { username, password, role, name, employeeId, isActive } = req.body;
    // Kiểm tra username đã tồn tại chưa
    const existed = await User.findOne({ username });
    if (existed) {
      return res.status(409).json({ error: 'Tên đăng nhập đã tồn tại!' });
    }
    if (!password) return res.status(400).json({ error: 'Thiếu mật khẩu' });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      username,
      password: hashedPassword,
      role,
      name,
      employeeId,
      isActive
    });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    console.error(err);
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Cập nhật user theo employeeId
exports.updateUserByEmployeeId = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const user = await User.findOneAndUpdate({ employeeId }, req.body, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
// Cập nhật user theo mã thẻ
exports.updateUserByCardNumber = async (req, res) => {
  try {
    const { cardNumber } = req.params;
    // Mỗi user chỉ có một mã thẻ, chỉ cần update một user
    const user = await User.findOneAndUpdate(
      { cardNumber },
      { $unset: { cardNumber: "" } },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: 'Không tìm thấy user với mã thẻ này' });
    res.json({ message: 'Đã bỏ thẻ khỏi nhân viên', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Xóa mềm người dùng (chỉ set isActive = false)
exports.delete = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    // Emit tới room_1234 khi khóa tài khoản
    const io = req.app.get('io');
    if (io && user.cardNumber) {
      io.to('room_1234').emit('user-action', {
        cardNumber: user.cardNumber,
        action: 'delete'
      });
    }
    res.json({ message: 'Đã đóng tài khoản này', user });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
};

// Khôi phục người dùng (set isActive = true)
exports.restore = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
    if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    // Emit tới room_1234 khi mở lại tài khoản
    const io = req.app.get('io');
    if (io && user.cardNumber) {
      io.to('room_1234').emit('user-action', {
        cardNumber: user.cardNumber,
        action: 'restore'
      });
    }
    res.json({ message: 'Đã khôi phục người dùng', user });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
};
