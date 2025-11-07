
const express = require('express');
const router = express.Router();
const DeviceController = require('../controllers/DeviceController');
const auth = require('../middlewares/auth');

router.get('/', auth, DeviceController.getAllDevices);
router.get('/:id', auth, DeviceController.getDeviceById);
router.post('/', auth, DeviceController.createDevice);
router.put('/:id', auth, DeviceController.updateDevice);
router.delete('/:id', auth, DeviceController.deleteDevice);

module.exports = router;
