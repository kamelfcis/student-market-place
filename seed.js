/**
 * Demo seed — creates admin + demo user + sample categories + products
 * Run: node seed.js
 */

require('dotenv').config()
const pool = require('./db')
const bcrypt = require('bcrypt')

const ADMIN = {
  email: 'admin@unimarket.com',
  password: 'Admin@123',
  full_name: 'Admin User',
  phone: '01000000000',
}

const DEMO_USER = {
  email: 'student@unimarket.com',
  password: 'Student@123',
  full_name: 'Demo Student',
  phone: '01111111111',
}

const CATEGORIES = [
  'Textbooks',
  'Electronics',
  'Furniture',
  'Clothing',
  'Sports & Fitness',
  'Art & Supplies',
  'Food & Groceries',
  'Other',
]

const PRODUCTS = (sellerId, categories) => [
  {
    seller_id: sellerId,
    category_id: categories['Electronics'],
    title: 'MacBook Pro 2020 — Excellent Condition',
    description: 'Barely used, 8GB RAM, 256GB SSD. Comes with original charger.',
    price: 32000,
    status: 'active',
    images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=70'],
  },
  {
    seller_id: sellerId,
    category_id: categories['Textbooks'],
    title: 'Calculus Early Transcendentals — 8th Edition',
    description: 'James Stewart. Slight highlights on a few pages, otherwise perfect.',
    price: 850,
    status: 'active',
    images: ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=70'],
  },
  {
    seller_id: sellerId,
    category_id: categories['Furniture'],
    title: 'IKEA Study Desk — White',
    description: 'Great condition. Moving out of dorm. Assembly required.',
    price: 1200,
    status: 'active',
    images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=70'],
  },
  {
    seller_id: sellerId,
    category_id: categories['Electronics'],
    title: 'Sony WH-1000XM4 Noise Cancelling Headphones',
    description: '6 months old. Selling because I upgraded. Original box included.',
    price: 5500,
    status: 'active',
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=70'],
  },
  {
    seller_id: sellerId,
    category_id: categories['Textbooks'],
    title: 'Organic Chemistry — McMurry 9th Edition',
    description: 'Perfect condition. No highlights.',
    price: 700,
    status: 'active',
    images: ['https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=400&q=70'],
  },
  {
    seller_id: sellerId,
    category_id: categories['Clothing'],
    title: 'University Hoodie — XL',
    description: 'Worn twice. Perfect for campus.',
    price: 450,
    status: 'active',
    images: ['https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=400&q=70'],
  },
]

async function upsertUser(user) {
  const hash = await bcrypt.hash(user.password, 10)
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [user.email])
  if (existing.length > 0) {
    console.log(`  ✓ User already exists: ${user.email}`)
    return existing[0].id
  }
  const [res] = await pool.query(
    'INSERT INTO users (email, password_hash, full_name, phone) VALUES (?, ?, ?, ?)',
    [user.email, hash, user.full_name, user.phone]
  )
  console.log(`  ✓ Created user: ${user.email}`)
  return res.insertId
}

async function main() {
  console.log('\n🌱  Seeding demo data...\n')

  // Users
  console.log('👤  Users:')
  const adminId = await upsertUser(ADMIN)
  const demoId = await upsertUser(DEMO_USER)

  // Categories
  console.log('\n📁  Categories:')
  const catMap = {}
  for (const name of CATEGORIES) {
    const [existing] = await pool.query('SELECT id FROM categories WHERE name = ?', [name])
    if (existing.length > 0) {
      catMap[name] = existing[0].id
      console.log(`  ✓ Exists: ${name}`)
    } else {
      const [res] = await pool.query('INSERT INTO categories (name) VALUES (?)', [name])
      catMap[name] = res.insertId
      console.log(`  ✓ Created: ${name}`)
    }
  }

  // Products (by demo user)
  console.log('\n🛍️   Products:')
  for (const p of PRODUCTS(demoId, catMap)) {
    const [existing] = await pool.query(
      'SELECT id FROM products WHERE title = ? AND seller_id = ?',
      [p.title, p.seller_id]
    )
    if (existing.length > 0) {
      console.log(`  ✓ Exists: ${p.title}`)
      continue
    }
    const [res] = await pool.query(
      'INSERT INTO products (seller_id, category_id, title, description, price, status) VALUES (?, ?, ?, ?, ?, ?)',
      [p.seller_id, p.category_id, p.title, p.description, p.price, p.status]
    )
    if (p.images?.length > 0) {
      for (let i = 0; i < p.images.length; i++) {
        await pool.query(
          'INSERT INTO images (product_id, image_url, sort_order) VALUES (?, ?, ?)',
          [res.insertId, p.images[i], i]
        )
      }
    }
    console.log(`  ✓ Created: ${p.title}`)
  }

  console.log('\n\n✅  Seed complete!\n')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('  🔑  CREDENTIALS')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`  Admin   →  ${ADMIN.email}  /  ${ADMIN.password}`)
  console.log(`  Student →  ${DEMO_USER.email}  /  ${DEMO_USER.password}`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  console.log('  Admin dashboard → http://localhost:5173/admin')
  console.log('  (Log in as admin first)\n')

  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
