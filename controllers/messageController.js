/**
 * Chat between two users. Optional link to a product.
 */
const db = require("../db");

async function sendMessage(req, res) {
  try {
    const { receiver_id, product_id, body } = req.body;
    const sender_id = req.user.id;

    if (!receiver_id || !body || !String(body).trim()) {
      return res.status(400).json({
        success: false,
        message: "receiver_id and body are required",
      });
    }

    const rid = Number(receiver_id);
    if (!rid || rid === sender_id) {
      return res.status(400).json({
        success: false,
        message: "Invalid receiver_id",
      });
    }

    const [users] = await db.execute(`SELECT id FROM users WHERE id = ?`, [rid]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found",
      });
    }

    let pid = null;
    if (product_id != null && product_id !== "") {
      pid = Number(product_id);
      const [prods] = await db.execute(`SELECT id FROM products WHERE id = ?`, [pid]);
      if (prods.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }
    }

    const [result] = await db.execute(
      `INSERT INTO messages (sender_id, receiver_id, product_id, body)
       VALUES (?, ?, ?, ?)`,
      [sender_id, rid, pid, String(body).trim()]
    );

    return res.status(201).json({
      success: true,
      data: {
        id: result.insertId,
        sender_id,
        receiver_id: rid,
        product_id: pid,
        body: String(body).trim(),
      },
    });
  } catch (err) {
    console.error("sendMessage error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

/**
 * Messages between the logged-in user and ?with=OTHER_USER_ID
 * (both directions, ordered by time).
 */
async function getMessages(req, res) {
  try {
    const withUserId = Number(req.query.with);
    if (!withUserId) {
      return res.status(400).json({
        success: false,
        message: 'Query param "with" (other user id) is required',
      });
    }

    const me = req.user.id;
    const [rows] = await db.execute(
      `SELECT m.*, 
              s.full_name AS sender_name,
              r.full_name AS receiver_name
       FROM messages m
       JOIN users s ON s.id = m.sender_id
       JOIN users r ON r.id = m.receiver_id
       WHERE (m.sender_id = ? AND m.receiver_id = ?)
          OR (m.sender_id = ? AND m.receiver_id = ?)
       ORDER BY m.created_at ASC`,
      [me, withUserId, withUserId, me]
    );

    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error("getMessages error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = { sendMessage, getMessages };
