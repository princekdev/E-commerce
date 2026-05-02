/**
 * Seed Script
 * Run:  node backend/scripts/seed.js
 * Creates 1 admin user + sample DB products (supplement Amazon API data)
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User    = require('../models/User.model');
const Product = require('../models/Product.model');

const ADMIN = {
  name:     'Admin',
  email:    'admin@soleluxe.com',
  password: 'admin123',
  isAdmin:  true,
};

const SAMPLE_PRODUCTS = [
  {
    name:         'SoleLuxe Comfort Walker – Women',
    description:  'Handcrafted leather walking shoes with memory foam insoles. Ideal for all-day comfort. Exclusive to SoleLuxe.',
    price:        3499,
    originalPrice: 5999,
    category:     'female',
    brand:        'SoleLuxe',
    stock:        25,
    images: [
      { url: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600', alt: 'Women Walker' },
    ],
  },
  {
    name:         'SoleLuxe Trail Blazer – Men',
    description:  'Rugged trail running shoes with reinforced toe box and anti-slip outsole. Perfect for outdoor adventures.',
    price:        4299,
    originalPrice: 6999,
    category:     'male',
    brand:        'SoleLuxe',
    stock:        18,
    images: [
      { url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', alt: 'Men Trail' },
    ],
  },
  {
    name:         'SoleLuxe KidStep Light-Up Sneakers',
    description:  'Fun LED light-up sneakers for active kids. Durable Velcro closure, machine washable upper.',
    price:        1299,
    originalPrice: 2199,
    category:     'kids',
    brand:        'SoleLuxe',
    stock:        60,
    images: [
      { url: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600', alt: 'Kids Sneakers' },
    ],
  },
  {
    name:         'SoleLuxe Heeled Mule – Women',
    description:  'Elegant block-heeled mules in genuine suede. Available in nude, black and terracotta.',
    price:        2799,
    originalPrice: 4500,
    category:     'female',
    brand:        'SoleLuxe',
    stock:        12,
    images: [
      { url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600', alt: 'Heeled Mule' },
    ],
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB\n');

  // Admin user
  const existing = await User.findOne({ email: ADMIN.email });
  if (!existing) {
    await User.create(ADMIN);
    console.log('👤 Admin created:', ADMIN.email);
  } else {
    console.log('👤 Admin already exists:', ADMIN.email);
  }

  // Products
  for (const p of SAMPLE_PRODUCTS) {
    const exists = await Product.findOne({ name: p.name });
    if (!exists) {
      await Product.create({ ...p, source: 'db', isActive: true });
      console.log('📦 Seeded:', p.name);
    } else {
      console.log('📦 Already exists:', p.name);
    }
  }

  console.log('\n🚀 Seed complete!');
  console.log('─────────────────────────');
  console.log('Admin login:');
  console.log(`  Email:    ${ADMIN.email}`);
  console.log(`  Password: ${ADMIN.password}`);
  console.log('─────────────────────────');
  console.log('\nNow set your RAPID_API_KEY in backend/.env');
  console.log('to start fetching live Amazon footwear data.\n');
  process.exit(0);
}

seed().catch((err) => { console.error('❌ Seed failed:', err.message); process.exit(1); });
