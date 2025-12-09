const mongoose = require('mongoose');
const User = require('./models/User');
// Hardcoding URI since .env might not be picked up easily in this context or I can just try to require it
// Assuming .env is in current dir
require('dotenv').config();

const promote = async () => {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(process.env.MONGO_URI);
        
        const email = 'adityagamer717@gmail.com';
        console.log(`Finding user ${email}...`);
        
        const user = await User.findOne({ email });
        if (user) {
            user.role = 'super-admin';
            await user.save();
            console.log(`SUCCESS: Promoted ${email} to super-admin`);
            console.log('Current User State:', user);
        } else {
            console.log(`ERROR: User ${email} not found`);
        }
        process.exit();
    } catch(e) { 
        console.error('Migration Failed:', e); 
        process.exit(1); 
    }
};

promote();
