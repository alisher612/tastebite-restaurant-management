const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const userController = require('../controllers/userController');

// Registration
router.get('/register', (req, res) => res.render('auth/register', { title: 'Register' }));
router.post('/register', upload.single('profileImage'), userController.registerUser);

// Login
router.get('/login', (req, res) => res.render('auth/login', { title: 'Login' }));
router.post('/login', userController.loginUser);

// Logout
router.get('/logout', userController.logoutUser);

module.exports = router;
