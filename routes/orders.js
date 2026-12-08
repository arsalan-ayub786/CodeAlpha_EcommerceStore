const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

// POST /api/orders  (login zaroori)
// Body: { address: "...", items: [{ productId: 1, quantity: 2 }] }
router.post('/', auth, (req, res) => {
  const { address, items } = req.body;

  if (!address || !address.trim()) {
    return res.status(400).json({ error: 'Delivery address is required' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const placeOrder = db.transaction(() => {
    let total = 0;
    const lines = [];

    for (const item of items) {
      const qty = parseInt(item.quantity, 10);
      if (!qty || qty < 1) fail('Invalid quantity');

      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId);
      if (!product) fail(`Product ${item.productId} not found`, 404);
      if (product.stock < qty) fail(`Not enough stock for ${product.name}`);

      total += product.price * qty;
      lines.push({ product, qty });
    }

    total = Math.round(total * 100) / 100;

    const order = db
      .prepare('INSERT INTO orders (user_id, total, address) VALUES (?, ?, ?)')
      .run(req.user.id, total, address.trim());

    const insertItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)'
    );
    const reduceStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    for (const { product, qty } of lines) {
      insertItem.run(order.lastInsertRowid, product.id, qty, product.price);
      reduceStock.run(qty, product.id);
    }

    return { orderId: order.lastInsertRowid, total };
  });

  try {
    const result = placeOrder();
    res.status(201).json({ message: 'Order placed successfully', ...result });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// GET /api/orders  (login user ke apne orders, items ke saath)
router.get('/', auth, (req, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
    .all(req.user.id);

  const itemsStmt = db.prepare(`
    SELECT oi.quantity, oi.price, p.name, p.image
    FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = ?
  `);

  res.json(orders.map((o) => ({ ...o, items: itemsStmt.all(o.id) })));
});

module.exports = router;