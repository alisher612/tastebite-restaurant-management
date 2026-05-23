const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');
const Reservation = require('../models/Reservation');
const Order = require('../models/Order');
const Contact = require('../models/Contact'); // Add this at top


// =====================
// Home
// =====================
router.get('/', async (req, res) => {
  const menuItems = await MenuItem.find().limit(6);
  res.render('pages/home', {
    title: 'Home',
    menuItems,
    user: res.locals.currentUser
  });
});

// =====================
// Menu
// =====================
router.get('/menu', async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;

  const menuItems = await MenuItem.find(filter);
  res.render('pages/menu', {
    title: 'Menu',
    menuItems,
    user: res.locals.currentUser
  });
});

// =====================
// Contact
// =====================
router.get('/contact', (req, res) => {
  res.render('pages/contact', { 
    title: 'Contact', 
    user: req.session.user // pass user to EJS
  });
});

// =====================
// Reserve Table (GET)
// =====================
router.get('/reserveTable', (req, res) => {
  const user = req.session.user;

  // ❌ Admin blocked
  if (user && user.role === 'admin') {
    req.flash('error', 'Admins cannot reserve tables.');
    return res.redirect('/');
  }

  res.render('pages/reserveTable', {
    title: 'Reserve Table',
    user
  });
});

// =====================
// Reserve Table (POST) ✅ THIS WAS MISSING
// =====================
router.post('/reserve', async (req, res) => {
  const user = req.session.user;

  // ❌ Guest blocked
  if (!user) {
    req.flash('error', 'Please create an account to reserve a table.');
    return res.redirect('/reserveTable');
  }

  // ❌ Admin blocked
  if (user.role === 'admin') {
    req.flash('error', 'Admins cannot reserve tables.');
    return res.redirect('/');
  }


  try {
    const reservation = new Reservation({
      user: user.id,
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      date: req.body.date,
      time: req.body.time,
      guests: req.body.guests,
      requests: req.body.requests
    });

    await reservation.save();

    req.flash('success', 'Table reserved successfully!');
    res.redirect('/');

  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to reserve table. Please try again.');
    res.redirect('/reserveTable');
  }
});

//orderRoute
router.get('/order/:id', async (req, res) => {
  const user = req.session.user;

  if (!user) {
    req.flash('error', 'Please login to place an order.');
    return res.redirect('/login');
  }

  if (user.role === 'admin') {
    req.flash('error', 'Admins cannot place orders.');
    return res.redirect('/');
  }

  const item = await MenuItem.findById(req.params.id);
  if (!item) return res.redirect('/menu');

  res.render('pages/order', {
    title: 'Place Order',
    user,
    item
  });
});


//post order route
router.post('/order', async (req, res) => {
  const user = req.session.user;
  if (!user) return res.redirect('/login');

  try {
    const { menuItem, quantity, price } = req.body;

    const totalPrice = quantity * price;

    const order = new Order({
      user: user.id,
      items: [
        {
          menuItem,
          quantity
        }
      ],
      totalPrice,
      status: 'Pending'
    });

    await order.save();

    req.flash('success', 'Order placed successfully (Cash on Delivery)');
    res.redirect('/');

  } catch (err) {
    console.error(err);
    req.flash('error', 'Order failed. Try again.');
    res.redirect('/menu');
  }
});

// POST route for sending message
router.post('/contact', async (req, res) => {
  const user = req.session.user;

  if (!user || user.role !== 'customer') {
    req.flash('error', 'You must be logged in as a customer to send a message.');
    return res.redirect('/contact');
  }

  try {
    const message = new Contact({
      user: user.id,
      fullName: req.body.fullName,
      email: req.body.email,
      subject: req.body.subject,
      message: req.body.message
    });

    await message.save();
    req.flash('success', 'Message sent successfully!');
    res.redirect('/contact');

  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to send message. Please try again.');
    res.redirect('/contact');
  }
});
module.exports = router;
