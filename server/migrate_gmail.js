const mongoose = require('mongoose');
const User = require('./models/User');
// Hardcoding URI since .env might not be picked up easily in this context
// Assuming typical local mongo URI if .env fails, but try to use .env
require('dotenv').config();

const migrate = async () => {
    try {
        console.log('Connecting to DB...');
        // Fallback to local if env missing
        const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/campus-market';
        await mongoose.connect(uri);
        
        console.log('Finding @gmail.com users...');
        
        // Update all users with gmail.com who are NOT already 'Global'
        const res = await User.updateMany(
            { email: { $regex: '@gmail.com$', $options: 'i' } },
            { $set: { campusId: 'Global' } }
        );

        console.log(`Migration Complete.`);
        console.log(`Matched & Modified Count: ${res.modifiedCount}`);
        
        process.exit();
    } catch(e) { 
        console.error('Migration Failed:', e); 
        process.exit(1); 
    }
};

migrate();
