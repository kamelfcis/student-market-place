/**
 * Rate another user (e.g. after a sale). Stars 1–5.
 */
const db = require("../db");

async function addRating(req, res) {
  try {
    const { rated_user_id, product_id, stars, comment } = req.body;
    const rater_id = req.user.id;

    if (!rated_user_id || stars === undefined || stars === null) {
      return res.status(400).json({
        success: false,
        message: "rated_user_id and stars are required",
      });
    }

    const ratedId = Number(rated_user_id);
    if (!ratedId || ratedId === rater_id) {
      return res.status(400).json({
        success: false,
        message: "Invalid rated_user_id",
      });
    }

    const starNum = Number(stars);
    if (!Number.isInteger(starNum) || starNum < 1 || starNum > 5) {
      return res.status(400).json({
        success: false,
        message: "stars must be an integer from 1 to 5",
      });
    }

    const [users] = await db.execute(`SELECT id FROM users WHERE id = ?`, [ratedId]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User to rate not found",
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
      `INSERT INTO ratings (rater_id, rated_user_id, product_id, stars, comment)
       VALUES (?, ?, ?, ?, ?)`,
      [
        rater_id,
        ratedId,
        pid,
        starNum,
        comment != null ? String(comment).slice(0, 500) : null,
      ]
    );

    return res.status(201).json({
      success: true,
      data: {
        id: result.insertId,
        rater_id,
        rated_user_id: ratedId,
        product_id: pid,
        stars: starNum,
        comment: comment != null ? String(comment).slice(0, 500) : null,
      },
    });
  } catch (err) {
    console.error("addRating error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function getUserRatings(req, res) {
  try {
    const userId = Number(req.params.userId);
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Invalid user id",
      });
    }

    const [rows] = await db.execute(
      `SELECT r.*, u.full_name AS rater_name
       FROM ratings r
       JOIN users u ON u.id = r.rater_id
       WHERE r.rated_user_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    );

    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error("getUserRatings error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = { addRating, getUserRatings };
