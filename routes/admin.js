const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const { isAdmin } = require('../middleware/auth');

const User = require('../models/User');
const Order = require('../models/Order');
const Reservation = require('../models/Reservation');
const Contact = require('../models/Contact');
const MenuItem = require('../models/MenuItem');

// -------------------- Multer Setup --------------------
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, path.join(__dirname, '../public/uploads/menu/'));
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// -------------------- Admin Dashboard --------------------
router.get('/', isAdmin, async (req, res) => {
  try {
    const users = await User.find();
    const orders = await Order.find();
    const reservations = await Reservation.find();
    const messages = await Contact.find().sort({ createdAt: -1 });
    const menuItems = await MenuItem.find();

    res.render('admin/dashboard', { 
      title: 'Admin Dashboard', 
      users, 
      orders, 
      reservations,
      messages,
      menuItems
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load dashboard.');
    res.redirect('/');
  }
});

// -------------------- Manage Menu --------------------

// Show Manage Menu page
router.get('/manageMenu', isAdmin, async (req, res) => {
  try {
    const menuItems = await MenuItem.find();
    const categories = await MenuItem.distinct('category');
    res.render('admin/menu', { title: 'Manage Menu', menuItems, categories });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load menu page.');
    res.redirect('/admin');
  }
});

// Add new menu item
router.post('/manageMenu', isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, category, price, description } = req.body;

    if (!name || !category || !price) {
      req.flash('error', 'Name, category, and price are required.');
      return res.redirect('/admin/manageMenu');
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum)) {
      req.flash('error', 'Price must be a number.');
      return res.redirect('/admin/manageMenu');
    }

    let imagePath = '';
    if (req.file) imagePath = '/uploads/menu/' + req.file.filename;

    const menuItem = new MenuItem({
      name,
      category,
      price: priceNum,
      description: description || '',
      image: imagePath
    });

    await menuItem.save();
    req.flash('success', 'Menu item added successfully!');
    res.redirect('/admin/manageMenu');
  } catch (err) {
    console.error('Error adding menu item:', err);
    req.flash('error', 'Failed to add menu item.');
    res.redirect('/admin/manageMenu');
  }
});

// Edit menu item page
router.get('/manageMenu/:id/edit', isAdmin, async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      req.flash('error', 'Menu item not found.');
      return res.redirect('/admin/manageMenu');
    }
    const categories = await MenuItem.distinct('category');
    res.render('admin/editMenu', { title: 'Edit Menu Item', menuItem, categories });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load edit page.');
    res.redirect('/admin/manageMenu');
  }
});

// Update menu item
router.post('/manageMenu/:id/edit', isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, category, price, description } = req.body;
    const updateData = {
      name,
      category,
      price: parseFloat(price),
      description
    };
    if (req.file) updateData.image = '/uploads/menu/' + req.file.filename;

    await MenuItem.findByIdAndUpdate(req.params.id, updateData);
    req.flash('success', 'Menu item updated successfully!');
    res.redirect('/admin/manageMenu');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update menu item.');
    res.redirect('/admin/manageMenu');
  }
});

// Delete menu item
router.post('/manageMenu/:id/delete', isAdmin, async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    req.flash('success', 'Menu item deleted successfully!');
    res.redirect('/admin/manageMenu');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete menu item.');
    res.redirect('/admin/manageMenu');
  }
});

// -------------------- Manage Users --------------------
router.get('/manageUsers', isAdmin, async (req, res) => {
  try {
    const users = await User.find();
    res.render('admin/manageUsers', { title: 'Manage Users', users });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load users.');
    res.redirect('/admin');
  }
});

router.post('/manageUsers/:id/delete', isAdmin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    req.flash('success', 'User deleted successfully!');
    res.redirect('/admin/manageUsers');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete user.');
    res.redirect('/admin/manageUsers');
  }
});

// -------------------- Manage Orders --------------------
router.get('/manageOrders', isAdmin, async (req, res) => {
  try {
    const orders = await Order.find().populate('user').populate('items.menuItem');
    res.render('admin/manageOrders', { title: 'Manage Orders', orders });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load orders.');
    res.redirect('/admin');
  }
});

router.post('/manageOrders/:id/delete', isAdmin, async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    req.flash('success', 'Order deleted successfully!');
    res.redirect('/admin/manageOrders');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete order.');
    res.redirect('/admin/manageOrders');
  }
});

router.post('/manageOrders/:id/status', isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    await Order.findByIdAndUpdate(req.params.id, { status });
    req.flash('success', 'Order status updated successfully!');
    res.redirect('/admin/manageOrders');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update status.');
    res.redirect('/admin/manageOrders');
  }
});

// -------------------- Manage Reservations --------------------
router.get('/manageReservations', isAdmin, async (req, res) => {
  try {
    const reservations = await Reservation.find().populate({ path: 'user', select: 'fullName email', strictPopulate: false });
    res.render('admin/manageReservations', { title: 'Manage Reservations', reservations });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load reservations.');
    res.redirect('/admin');
  }
});

router.post('/manageReservations/:id/delete', isAdmin, async (req, res) => {
  try {
    await Reservation.findByIdAndDelete(req.params.id);
    req.flash('success', 'Reservation deleted successfully!');
    res.redirect('/admin/manageReservations');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete reservation.');
    res.redirect('/admin/manageReservations');
  }
});

// -------------------- Contact Messages --------------------
router.get('/messages', isAdmin, async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.render('admin/messages', { title: 'Contact Messages', messages });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load messages.');
    res.redirect('/admin');
  }
});

router.post('/messages/:id/delete', isAdmin, async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    req.flash('success', 'Message deleted successfully!');
    res.redirect('/admin');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete message.');
    res.redirect('/admin');
  }
});

// update status route
router.post('/manageReservations/:id/status', isAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    await Reservation.findByIdAndUpdate(req.params.id, { status });

    req.flash('success', 'Reservation status updated!');
    res.redirect('/admin/manageReservations');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update reservation status');
    res.redirect('/admin/manageReservations');
  }
});



module.exports = router;
