require('dotenv').config();
const mongoose = require('mongoose');
const Plan = require('../models/Plan');
const User = require('../models/User');

const plans = [
  {
    name: 'Starter',
    price: 9,
    duration: 30,
    badge: null,
    features: [
      '5 Projects',
      '10 GB Storage',
      'Email Support',
      'API Access',
    ],
  },
  {
    name: 'Pro',
    price: 29,
    duration: 30,
    badge: null,
    features: [
      'Unlimited Projects',
      '100 GB Storage',
      'Priority Support',
      'API Access',
      'Analytics',
    ],
  },
  {
    name: 'Team',
    price: 79,
    duration: 30,
    badge: null,
    features: [
      'Unlimited Projects',
      '1 TB Storage',
      '24/7 Support',
      'API Access',
      'Analytics',
      '10 Seats',
    ],
  },
  {
    name: 'Enterprise',
    price: 199,
    duration: 365,
    badge: null,
    features: [
      'Unlimited Everything',
      'Custom Storage',
      'Dedicated Manager',
      'SSO/SAML',
      'SLA 99.99%',
    ],
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    await Plan.deleteMany({});
    await Plan.insertMany(plans);
    console.log('✅ Plans seeded:', plans.length, 'plans');

    // Create a default admin user
    const adminExists = await User.findOne({ email: 'admin@demo.com' });
    if (!adminExists) {
      await User.create({
        name: 'Admin User',
        email: 'admin@demo.com',
        password: 'admin123',
        role: 'admin',
      });
      console.log('✅ Admin user created: admin@demo.com / admin123');
    }

    // Create a default regular user
    const userExists = await User.findOne({ email: 'user@demo.com' });
    if (!userExists) {
      await User.create({
        name: 'Demo User',
        email: 'user@demo.com',
        password: 'user123',
        role: 'user',
      });
      console.log('✅ Demo user created: user@demo.com / user123');
    }

    console.log('\n🎉 Seed complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDB();
