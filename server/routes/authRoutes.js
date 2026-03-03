const express = require('express');
const router = express.Router();
const { register, login, getMe, getUsers, updateUserInfo, deleteUser } = require('../controllers/authController');
const { auth, authorize } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, getMe);

// User Management (Admin Only)
router.get('/users', auth, authorize(['Admin']), getUsers);
router.put('/users/:id', auth, authorize(['Admin']), updateUserInfo);
router.delete('/users/:id', auth, authorize(['Admin']), deleteUser);

module.exports = router;
