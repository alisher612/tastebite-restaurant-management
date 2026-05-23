const MenuItem = require('../models/MenuItem');
const path = require('path');
const fs = require('fs');

// Add menu item
exports.addMenuItem = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    let image = req.file ? '/uploads/menu/' + req.file.filename : undefined;

    await MenuItem.create({ name, description, price, category, image });

    req.flash('success', 'Menu item added');
    res.redirect('/admin/manageMenu');
  } catch(err) {
    console.error(err);
    req.flash('error', 'Failed to add menu item');
    res.redirect('/admin/manageMenu');
  }
};

// Delete menu item
exports.deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    if(menuItem.image){
      const imgPath = path.join(__dirname, '../public', menuItem.image);
      if(fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
    await menuItem.deleteOne();
    req.flash('success', 'Menu item deleted');
    res.redirect('/admin/manageMenu');
  } catch(err) {
    console.error(err);
    req.flash('error', 'Failed to delete menu item');
    res.redirect('/admin/manageMenu');
  }
};
