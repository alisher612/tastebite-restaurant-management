const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const { isCustomer } = require('../middleware/auth');
const orderController = require('../controllers/orderController');
const reservationController = require('../controllers/reservationController');
const User = require('../models/User');
const Order = require('../models/Order');
const Reservation = require('../models/Reservation');

// -------------------- Multer for profile image --------------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../public/uploads/profiles/'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// -------------------- Dashboard --------------------
router.get('/', isCustomer, async (req, res) => {
  try {
    const user = req.session.user;
    if (!user) {
      req.flash('error', 'Please login first');
      return res.redirect('/login');
    }

    const userId = user.id;

    // Count orders and reservations for display
    const ordersCount = await Order.countDocuments({ user: userId });
    const reservationsCount = await Reservation.countDocuments({ user: userId });

    res.render('customer/dashboard', {
      title: 'Dashboard',
      currentUser: user,
      ordersCount,
      reservationsCount
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load dashboard');
    res.redirect('/');
  }
});

// -------------------- Orders --------------------
router.get('/orders', isCustomer, orderController.viewOrders);
router.post('/orders', isCustomer, orderController.placeOrder);
router.post('/orders/:id/cancel', isCustomer, orderController.cancelOrder);

// -------------------- Reservations --------------------
router.get('/reservations', isCustomer, reservationController.viewReservations);
router.post('/reservations', isCustomer, reservationController.createReservation);
router.post('/reservations/:id/cancel', isCustomer, reservationController.cancelReservation);

// -------------------- Profile --------------------
// GET Profile
router.get('/profile', isCustomer, async (req, res) => {
  const user = req.session.user;
  if (!user) {
    req.flash('error', 'Please login first');
    return res.redirect('/login');
  }
  res.render('customer/profile', { title: 'Profile', currentUser: user });
});

// POST Profile Update
router.post('/profile', isCustomer, upload.single('image'), async (req, res) => {
  try {
    const sessionUser = req.session.user;
    if (!sessionUser) {
      req.flash('error', 'Please login first.');
      return res.redirect('/login');
    }

    const userId = sessionUser.id;
    const { fullName } = req.body;

    const updateData = { fullName };

    if (req.file) {
      updateData.profileImage = '/uploads/profiles/' + req.file.filename;
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true });
    if (!updatedUser) throw new Error('User not found');

    // Update session with latest info
    req.session.user.fullName = updatedUser.fullName;
    req.session.user.profileImage = updatedUser.profileImage;

    req.flash('success', 'Profile updated successfully!');
    res.redirect('/dashboard/profile');
  } catch (err) {
    console.error('Profile update error:', err);
    req.flash('error', 'Failed to update profile.');
    res.redirect('/dashboard/profile');
  }
});

module.exports = router;
