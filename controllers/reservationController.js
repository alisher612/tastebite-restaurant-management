const Reservation = require('../models/Reservation');
const { sendEmailCustomer, sendEmailAdmin } = require('./emailController');

// -------------------- Show all reservations for current customer --------------------
exports.viewReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.session.user.id })
      .sort({ date: -1, time: 1 }); // upcoming first

    res.render('customer/reservations', {
      title: 'My Reservations',
      reservations,
      currentUser: req.session.user
    });
  } catch (err) {
    console.error('Failed to load reservations:', err);
    req.flash('error', 'Failed to load reservations.');
    res.redirect('/dashboard');
  }
};

// -------------------- Create new reservation --------------------
exports.createReservation = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { date, time, guests } = req.body;

    const reservation = await Reservation.create({
      user: userId,
      date,
      time,
      guests,
      status: 'Pending'
    });

    // Send confirmation email (non-blocking)
    try {
      await sendEmailCustomer(req.session.user.email, reservation, 'reservation');
    } catch (err) {
      console.error('Customer email failed:', err);
    }

    req.flash('success', 'Table reserved successfully!');
    res.redirect('/dashboard/reservations');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to reserve table');
    res.redirect('/dashboard/reservations');
  }
};

// -------------------- Cancel reservation --------------------
exports.cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id).populate('user');
    if (!reservation) {
      req.flash('error', 'Reservation not found');
      return res.redirect('/dashboard/reservations');
    }

    reservation.status = 'Cancelled';
    await reservation.save();

    // Notify admin
    try {
      await sendEmailAdmin(reservation.user, reservation, 'reservation-cancel');
    } catch (err) {
      console.error('Admin email failed:', err);
    }

    req.flash('success', 'Reservation cancelled successfully');
    res.redirect('/dashboard/reservations');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to cancel reservation');
    res.redirect('/dashboard/reservations');
  }
};
