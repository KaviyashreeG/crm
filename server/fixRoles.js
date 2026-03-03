const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crm_db';

const promoteAdmin = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // Promote all existing users to Admin
        const users = await User.find({});

        if (users.length === 0) {
            console.log('No users found in database');
            process.exit(0);
        }

        for (const user of users) {
            if (user.role !== 'Admin') {
                user.role = 'Admin';
                await user.save();
                console.log(`Promoted ${user.email} to Admin`);
            } else {
                console.log(`${user.email} is already an Admin`);
            }
        }

        console.log('Role fix complete!');
        process.exit(0);
    } catch (err) {
        console.error('Error promoting admin:', err);
        process.exit(1);
    }
};

promoteAdmin();
