const mongoose = require('mongoose');
const Campus = require('./models/Campus');
require('dotenv').config();

const updateCampusName = async () => {
    try {
        console.log('Connecting...');
        const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/campus-market';
        await mongoose.connect(uri);

        // Find campus with domain gmail.com or name "Global Campus"
        const campus = await Campus.findOne({ $or: [{ domain: 'gmail.com' }, { name: 'Global Campus' }] });
        
        if (campus) {
            console.log('Found Campus:', campus);
            campus.name = 'Global';
            campus.domain = 'gmail.com'; // Ensure domain matches what we expect
            await campus.save();
            console.log('UPDATED Campus Name to "Global"');
        } else {
            console.log('No "Global Campus" found in DB. Creating one...');
            await Campus.create({ name: 'Global', domain: 'gmail.com', isActive: true });
            console.log('Created "Global" campus');
        }

        process.exit();
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
};

updateCampusName();
