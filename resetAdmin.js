const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const User = require("./models/User");

async function resetAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    const updated = await User.findOneAndUpdate(
      { email: "admin@tastebite.com" },
      { password: hashedPassword },
      { new: true }
    );

    console.log("Admin password reset:", updated?.email);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

resetAdmin();