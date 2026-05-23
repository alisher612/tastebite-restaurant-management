// seed/admin.seed.js
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    const email = process.env.ADMIN_EMAIL || 'admin@example.com';
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log('Admin already exists');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('Admin@123', 10);

    const admin = new User({
      fullName: 'Admin',
      email: email,
      password: hashedPassword,
      phone: '0000000000',
      address: 'Admin Address',
      role: 'admin',
      profileImage: '/images/default-user.png'
    });

    await admin.save();
    console.log('Admin account created');
    process.exit(0);
  } catch (err) {
    console.error('Admin seed error:', err);
    process.exit(1);
  }
}

seedAdmin();
