const Review = require('../models/Review');

// Add review
exports.addReview = async (req, res) => {
  try {
    const { menuItem, rating, comment } = req.body;
    const userId = req.session.user.id;

    await Review.create({ user: userId, menuItem, rating, comment });
    req.flash('success', 'Review added successfully');
    res.redirect('/dashboard/reviews');

  } catch(err) {
    console.error(err);
    req.flash('error', 'Failed to add review');
    res.redirect('/dashboard/reviews');
  }
};
