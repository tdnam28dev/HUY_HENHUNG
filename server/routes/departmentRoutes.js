
const express = require('express');
const router = express.Router();
const DepartmentController = require('../controllers/DepartmentController');
const auth = require('../middlewares/auth');

router.get('/', auth, DepartmentController.getAllDepartments);
router.get('/:id', auth, DepartmentController.getDepartmentById);
router.post('/', auth, DepartmentController.createDepartment);
router.put('/:id', auth, DepartmentController.updateDepartment);
router.delete('/:id', auth, DepartmentController.deleteDepartment);

module.exports = router;
