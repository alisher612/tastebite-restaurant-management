const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false }, // allow guest reservations too
  fullName: String,
  email: String,
  phone: String,
  date: Date,
  time: String,
  guests: Number,
  requests: String,
   status: { type: String, enum: ['Pending', 'Cancelled'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Reservation', reservationSchema);
