const Database = require('better-sqlite3');
const path = require('path');
const os = require('os');

// Pehle project folder me database banane ki koshish, na ban sake to temp folder me
function openDatabase() {
  const preferred = process.env.DB_PATH || path.join(__dirname, 'shop.db');
  try {
    return new Database(preferred);
  } catch (err) {
    const fallback = path.join(os.tmpdir(), 'shop.db');
    console.log('Cannot write to ' + preferred + ', using ' + fallback);
    return new Database(fallback);
  }
}

const db = openDatabase();
db.pragma('journal_mode = WAL');
// ---------- Tables ----------
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image TEXT,
    category TEXT,
    stock INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total REAL NOT NULL,
    address TEXT NOT NULL,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );
`);

// ---------- Sample products (sirf pehli baar) ----------
const count = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;

if (count === 0) {
  const insert = db.prepare(
    'INSERT INTO products (name, description, price, image, category, stock) VALUES (?, ?, ?, ?, ?, ?)'
  );

    const sample = [
    ['Wireless Headphones', 'Bluetooth headphones with deep bass and 20-hour battery life.', 49.99, '/images/headphones.jpg', 'Electronics', 25],
    ['Smart Watch', 'Fitness tracking, heart-rate monitor and notifications.', 79.99, '/images/smartwatch.jpg', 'Electronics', 15],
    ['Backpack', 'Water-resistant laptop backpack with multiple compartments.', 34.5, '/images/backpack.jpg', 'Fashion', 40],
    ['Running Shoes', 'Lightweight and comfortable shoes for daily running.', 59.0, '/images/shoes.jpg', 'Fashion', 30],
    ['Desk Lamp', 'Adjustable LED lamp with three brightness levels.', 19.99, '/images/lamp.jpg', 'Home', 50],
    ['Coffee Mug', 'Ceramic mug, 350ml, dishwasher safe.', 8.99, '/images/mug.jpg', 'Home', 100],
    ['Mechanical Keyboard', 'RGB mechanical keyboard with blue switches.', 69.0, '/images/keyboard.jpg', 'Electronics', 20],
    ['Sunglasses', 'UV400 protection polarized sunglasses.', 14.99, '/images/sunglasses.jpg', 'Fashion', 60],
  ];

  const insertMany = db.transaction((items) => {
    for (const p of items) insert.run(...p);
  });
  insertMany(sample);
  console.log('Sample products added.');
}

module.exports = db;