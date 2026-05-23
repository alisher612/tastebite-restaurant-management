const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { sendEmailCustomer, sendEmailAdmin } = require('./emailController');

// -------------------- Show all orders for current customer --------------------
exports.viewOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.session.user.id })
      .populate('items.menuItem')
      .sort({ createdAt: -1 }); // newest first

    res.render('customer/orders', {
      title: 'My Orders',
      orders,
      currentUser: req.session.user
    });
  } catch (err) {
    console.error('Failed to load orders:', err);
    req.flash('error', 'Failed to load orders.');
    res.redirect('/dashboard');
  }
};

// -------------------- Place new order --------------------
exports.placeOrder = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { items } = req.body; // items = [{menuItem, quantity}]

    // Calculate total price
    let totalPrice = 0;
    for (let i of items) {
      const menuItem = await MenuItem.findById(i.menuItem);
      if (!menuItem) continue;
      totalPrice += menuItem.price * i.quantity;
    }

    // Create order
    const order = await Order.create({
      user: userId,
      items,
      totalPrice,
      status: 'Pending'
    });

    // Send confirmation email to customer (non-blocking)
    try {
      await sendEmailCustomer(req.session.user.email, order, 'order');
    } catch (err) {
      console.error('Customer email failed:', err);
    }

    req.flash('success', 'Order placed successfully!');
    res.redirect('/dashboard/orders');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to place order');
    res.redirect('/dashboard/orders');
  }
};

// -------------------- Cancel order --------------------
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user');
    if (!order) {
      req.flash('error', 'Order not found');
      return res.redirect('/dashboard/orders');
    }

    order.status = 'Cancelled';
    await order.save();

    // Notify admin
    try {
      await sendEmailAdmin(order.user, order, 'order-cancel');
    } catch (err) {
      console.error('Admin email failed:', err);
    }

    req.flash('success', 'Order cancelled successfully');
    res.redirect('/dashboard/orders');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to cancel order');
    res.redirect('/dashboard/orders');
  }
};
