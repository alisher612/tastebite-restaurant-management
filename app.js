require('dotenv').config();           // Load .env
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const path = require('path');
const cookieParser = require('cookie-parser');
const expressLayouts = require('express-ejs-layouts');

// Routes
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customer');
const adminRoutes = require('./routes/admin');

const app = express();

// =====================
// Database Connection
// =====================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// =====================
// Middleware
// =====================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(methodOverride('_method'));

app.use(expressLayouts);          // Add this
app.set('layout', 'layouts/boilerplate');  // Default layout

// =====================
// Session + Flash
// =====================
app.use(session({
  secret: process.env.SESSION_SECRET || 'secretkey',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 2 } // 2 hours
}));
app.use(flash());

// =====================
// Global Variables for EJS
// =====================
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// =====================
// Routes
// =====================
app.use('/', indexRoutes);                  // Home, Menu, Contact
app.use('/', authRoutes);                   // Login/Register
app.use('/dashboard', customerRoutes);     // Customer dashboard
app.use('/admin', adminRoutes);            // Admin dashboard

// =====================
// 404 Page
// =====================
app.use((req, res) => {
  res.status(404).render('pages/404', { title: "Page Not Found" });
});

// =====================
// Start Server
// =====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
