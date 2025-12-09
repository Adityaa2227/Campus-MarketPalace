const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

const run = async () => {
    await connectDB();
    
    const Campus = require('./models/Campus');
    const Offer = require('./models/Offer');
    const User = require('./models/User');

    console.log('\n--- CAMPUSES ---');
    const campuses = await Campus.find();
    console.log(campuses);

    console.log('\n--- OFFERS ANALYSIS ---');
    const now = new Date();
    console.log(`Current Server Time: ${now.toISOString()}`);
    
    const offers = await Offer.find();
    
    offers.forEach(o => {
        const isExpired = new Date(o.expiryDate) < now;
        console.log(`\nOffer: ${o.title} (${o.brand})`);
        console.log(`- Targets: ${JSON.stringify(o.targetCampuses)}`);
        console.log(`- Expiry: ${o.expiryDate} (Deleted: ${o.deletedAt})`);
        console.log(`- Is Expired? ${isExpired ? 'YES (Hidden)' : 'NO (Visible)'}`);
        console.log(`- Is Deleted? ${o.deletedAt ? 'YES (Hidden)' : 'NO (Visible)'}`);
        
        // Simulate Query Logic
        const targets = o.targetCampuses;
        const matchesAll = targets.includes('all');
        const matchesGlobal = targets.includes('Global') || targets.includes('gmail.com');
        
        console.log(`- Logic Check: Matches 'all'? ${matchesAll}, Matches Global? ${matchesGlobal}`);
    });

    process.exit();
};

run();
