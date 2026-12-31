
require('dotenv').config({
    path: require('path').join(__dirname, '.env')
});

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const connectDB = require('./config/db');
const User = require('./models/User');

const createAccounts = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        const accounts = [
            {
                username: 'Admin',
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD,
                role: 'admin'
            },
            {
                username: 'Manager',
                email: process.env.MANAGER_EMAIL,
                password: process.env.MANAGER_PASSWORD,
                role: 'manager'
            },
            {
                username: 'Staff',
                email: process.env.STAFF_EMAIL,
                password: process.env.STAFF_PASSWORD,
                role: 'staff'
            }
        ];

        // Create accounts
        for (const account of accounts) {

            if (!account.email || !account.password) {
                console.log(`${account.role} credentials missing`);
                continue;
            }

            const email = account.email.trim().toLowerCase();

            const existingUser = await User.findOne({ email });

            if (existingUser) {
                console.log(`${account.role} account already exists`);
                continue;
            }

            const hashedPassword = await bcrypt.hash(
                account.password,
                12
            );

            await User.create({
                username: account.username,
                email: email,
                password: hashedPassword,
                role: account.role
            });

            console.log(`${account.role} created successfully`);
        }

        console.log('Account creation process completed.');

    } catch (error) {
        console.error('Error:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

createAccounts();
