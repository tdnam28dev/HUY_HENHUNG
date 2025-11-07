require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const cors = require('cors');
const app = express();
const server = http.createServer(app);
const io = require('socket.io')(server, { cors: { origin: '*' } });
const initDefaultAdmin = require('./utils/initAdmin');
const cron = require('node-cron');
const { markAbsentsForToday } = require('./utils/markAbsents');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Kết nối MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('Kết nối MongoDB thành công');
  await initDefaultAdmin();
}).catch((err) => {
  console.error('Lỗi kết nối MongoDB:', err);
});

// Tích hợp socket.io cho các thiết bị
io.on('connection', (socket) => {
	socket.on('joinRoom', (roomId) => {
		socket.join(`room_${roomId}`);
		console.log(`Client đã vào phòng: room_${roomId}`);
		socket.emit('notification', {
			type: 'success',
			message: `Đã kết nối tới phòng: ${roomId}`,
			time: new Date(),
		});
	});

	socket.on('deviceMessage', (msg) => {
		console.log('Nhận deviceMessage từ ESP32:', msg);
		// Phản hồi lại client
		socket.emit('serverMessage', `Server đã nhận: ${msg}`);
	});

	socket.on('disconnect', () => {
		console.log('Client disconnected:', socket.id);
	});
});

// Cho phép truy cập io từ controller
app.set('io', io);

const authRoute = require('./routes/authRoute');
const userRoutes = require('./routes/userRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const accessLogRoutes = require('./routes/accessLogRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

const auth = require('./middlewares/auth');

app.use('/api/v1/auth', authRoute);
app.use('/api/v1/users', auth, userRoutes);
app.use('/api/v1/departments', auth, departmentRoutes);
app.use('/api/v1/devices', auth, deviceRoutes);
app.use('/api/v1/access-logs', auth, accessLogRoutes);
app.use('/api/v1/attendances', auth, attendanceRoutes);

const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || '0.0.0.0';
server.listen(PORT, HOST, () => {
	console.log(`Server đang chạy tại http://${HOST}:${PORT}`);
});

// Tự động lưu nhân viên vắng mặt mỗi ngày lúc 23:59
cron.schedule('59 23 * * *', async () => {
	try {
		await markAbsentsForToday();
		console.log('Đã lưu nhân viên vắng mặt!');
	} catch (err) {
		console.error('Lỗi khi lưu nhân viên vắng mặt:', err);
	}
});