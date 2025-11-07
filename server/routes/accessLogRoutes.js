
const express = require('express');
const router = express.Router();
const AccessLogController = require('../controllers/AccessLogController');
const auth = require('../middlewares/auth');

router.get('/', auth, AccessLogController.getAllAccessLogs);
router.get('/:id', auth, AccessLogController.getAccessLogById);
router.post('/', auth, AccessLogController.createAccessLog);
router.put('/:id', auth, AccessLogController.updateAccessLog);
router.delete('/:id', auth, AccessLogController.deleteAccessLog);

module.exports = router;
