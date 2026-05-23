const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem'); // adjust path if needed

// Connect to MongoDB (no extra options needed in Mongoose 7+)
mongoose.connect('mongodb://127.0.0.1:27017/tastebite')
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// Sample menu items
const menuItems = [
  {
    name: "Classic Cheeseburger",
    description: "Juicy beef patty with cheese, lettuce, tomato, and our special sauce.",
    price: 12.99,
    image: "/images/p1.jpg",
    category: "Burgers"
  },
  {
    name: "Margherita Pizza",
    description: "Fresh mozzarella, tomatoes, and basil on a crispy crust.",
    price: 10.99,
    image: "/images/p2.jpg",
    category: "Pizza"
  },
  {
    name: "Caesar Salad",
    description: "Crisp romaine lettuce with parmesan, croutons, and Caesar dressing.",
    price: 8.99,
    image: "/images/p3.jpg",
    category: "Salads"
  },
  {
    name: "Spaghetti Bolognese",
    description: "Classic Italian pasta with rich meat sauce and parmesan.",
    price: 11.99,
    image: "/images/p4.jpg",
    category: "Pasta"
  },
  {
    name: "Grilled Chicken Sandwich",
    description: "Tender chicken breast, lettuce, tomato, and aioli on a toasted bun.",
    price: 9.99,
    image: "/images/p5.jpg",
    category: "Sandwiches"
  },
  {
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with a molten center served with vanilla ice cream.",
    price: 6.99,
    image: "/images/p6.jpg",
    category: "Desserts"
  }
];


// Insert menu items
async function seedDB() {
  try {
    await MenuItem.deleteMany({}); // optional: clear existing menu
    await MenuItem.insertMany(menuItems);
    console.log("Menu items seeded successfully!");
    mongoose.connection.close();
  } catch (err) {
    console.error(err);
    mongoose.connection.close();
  }
}

seedDB();
