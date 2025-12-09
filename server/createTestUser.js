const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const createTestUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/campus-market");
        
        const email = "tester@example.com";
        let user = await User.findOne({ email });
        
        if (user) {
            console.log("User already exists:", email);
        } else {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash("password123", salt);
            
            user = new User({
                displayName: "Test User",
                email: email,
                password: hashedPassword,
                campusId: "Bit Mesra", // Same campus
                role: 'user'
            });
            await user.save();
            console.log("Created test user:", email);
        }
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

createTestUser();
