/**
 * Buyer creates an order for a product. Seller comes from the product row.
 */
const db = require("../db");

async function getMyOrders(req, res) {
  try {
    const buyer_id = req.user.id;

    const [rows] = await db.execute(
      `SELECT
         o.id,
         o.buyer_id,
         o.seller_id,
         o.product_id,
         o.quantity,
         o.total_price,
         o.status,
         o.created_at,
         p.title        AS product_title,
         p.description  AS product_description,
         p.status       AS product_status,
         p.price        AS product_unit_price,
         s.full_name    AS seller_name,
         s.email        AS seller_email,
         img.image_url  AS product_image
       FROM orders o
       LEFT JOIN products p   ON p.id = o.product_id
       LEFT JOIN users    s   ON s.id = o.seller_id
       LEFT JOIN images   img ON img.product_id = p.id AND img.sort_order = 0
       WHERE o.buyer_id = ?
       ORDER BY o.created_at DESC`,
      [buyer_id]
    );

    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error("getMyOrders error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function create(req, res) {
  try {
    const buyer_id = req.user.id;
    const { product_id, quantity } = req.body;

    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: "product_id is required",
      });
    }

    const pid = Number(product_id);
    const qty = quantity == null ? 1 : Number(quantity);

    if (!pid || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid product_id or quantity",
      });
    }

    const [prods] = await db.execute(
      `SELECT id, seller_id, price, status FROM products WHERE id = ?`,
      [pid]
    );

    if (prods.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const product = prods[0];

    if (product.seller_id === buyer_id) {
      return res.status(400).json({
        success: false,
        message: "You cannot order your own product",
      });
    }

    if (product.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Product is not available for order",
      });
    }

    const unit = Number(product.price);
    const total_price = Math.round(unit * qty * 100) / 100;

    const [result] = await db.execute(
      `INSERT INTO orders (buyer_id, seller_id, product_id, quantity, total_price, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [buyer_id, product.seller_id, pid, qty, total_price]
    );

    const [orderRows] = await db.execute(`SELECT * FROM orders WHERE id = ?`, [
      result.insertId,
    ]);

    return res.status(201).json({
      success: true,
      data: orderRows[0],
    });
  } catch (err) {
    console.error("order create error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = { create, getMyOrders };
