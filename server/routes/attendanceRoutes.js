
const express = require('express');
const router = express.Router();
const AttendanceController = require('../controllers/AttendanceController');
const auth = require('../middlewares/auth');

router.get('/', auth, AttendanceController.getAllAttendances);
router.get('/:id', auth, AttendanceController.getAttendanceById);
router.post('/', auth, AttendanceController.createAttendance);
router.put('/:id', auth, AttendanceController.updateAttendance);
router.delete('/:id', auth, AttendanceController.deleteAttendance);

module.exports = router;
