const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const auth = require('../middlewares/auth');

router.get('/', auth, UserController.getAllUsers);
router.get('/:id', auth, UserController.getUserById);
router.get('/card/:cardNumber', auth, UserController.getUserByCardNumber);
router.post('/', auth, UserController.createUser);
router.put('/:id', auth, UserController.updateUser);
router.put('/employee/:employeeId', auth, UserController.updateUserByEmployeeId);
router.put('/card/:cardNumber', auth, UserController.updateUserByCardNumber);
router.delete('/:id', auth, UserController.delete);
router.patch('/restore/:id', auth, UserController.restore);

module.exports = router;
