const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/campus-market');
    console.log('MongoDB Connected');

    const email = 'adityagamer717@gmail.com';
    const password = 'Aditya@2227';
    const displayName = 'Ultimate Admin';
    const campusId = 'Global-Campus';

    let user = await User.findOne({ email });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    if (user) {
      console.log('User found, updating to Admin...');
      user.password = hashedPassword;
      user.role = 'admin'; // or 'super-admin'
      await user.save();
      console.log('User updated successfully.');
    } else {
      console.log('User not found, creating new Admin...');
      user = new User({
        email,
        password: hashedPassword,
        displayName,
        campusId,
        role: 'admin'
      });
      await user.save();
      console.log('Admin created successfully.');
    }

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createAdmin();
