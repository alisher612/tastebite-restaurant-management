const User = require('../models/User');
const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');

// =====================
// Registration
// =====================
exports.registerUser = async (req, res) => {
  try {
    const { fullName, email, password, phone, address } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error', 'Email already exists');
      return res.redirect('/register');
    }

    // Profile Image
    let profileImage = '/images/default-user.png';
    if (req.file) {
      profileImage = '/uploads/users/' + req.file.filename;
    }

    const newUser = new User({
      fullName,
      email,
      password,
      phone,
      address,
      profileImage
    });

    await newUser.save();

    // Automatically log in new user
    req.session.user = {
      id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      role: newUser.role,
      profileImage: newUser.profileImage
    };

    req.flash('success', 'Registration successful!');

    // ✅ Simple redirect for new guests: Menu page
    return res.redirect('/');

  } catch (err) {
    console.error(err);
    req.flash('error', 'Something went wrong!');
    return res.redirect('/register');
  }
};

// =====================
// Login
// =====================
// Login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/login');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/login');
    }

    // Store user in session
    req.session.user = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage
    };

    req.flash('success', 'Welcome, ' + user.fullName);

    // Redirect based on role
    if (user.role === 'admin') {
      return res.redirect('/admin'); // Admin dashboard/panel
    } else {
      return res.redirect('/dashboard'); // Customer dashboard
    }

  } catch (err) {
    console.error(err);
    req.flash('error', 'Something went wrong!');
    res.redirect('/login');
  }
};


// Logout
exports.logoutUser = (req, res) => {
  if (!req.session.user) return res.redirect('/');

  const { fullName, role } = req.session.user;

  // ✅ Remove auth only
  req.session.user = null;

  // ✅ Flash survives
  req.flash(
    'success',
    `${fullName} logged out successfully!`
  );

  // ✅ Redirect
  res.redirect('/');
};



// =====================
// Profile Update (Optional)
// =====================
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const user = await User.findById(userId);

    const { fullName, phone, address } = req.body;

    // Update fields
    user.fullName = fullName || user.fullName;
    user.phone = phone || user.phone;
    user.address = address || user.address;

    // Profile Image
    if (req.file) {
      // Delete old image if not default
      if (user.profileImage && user.profileImage !== '/images/default-user.png') {
        const oldPath = path.join(__dirname, '../public', user.profileImage);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      user.profileImage = '/uploads/users/' + req.file.filename;
    }

    await user.save();

    // Update session
    req.session.user.fullName = user.fullName;
    req.session.user.phone = user.phone;
    req.session.user.address = user.address;
    req.session.user.profileImage = user.profileImage;

    req.flash('success', 'Profile updated successfully');
    res.redirect('/dashboard/profile');

  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update profile');
    res.redirect('/dashboard/profile');
  }
};
