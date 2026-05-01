/**
 * Logged-in user profile (no password returned).
 */
const db = require("../db");

async function getProfile(req, res) {
  try {
    const [rows] = await db.execute(
      `SELECT id, email, full_name, phone, created_at FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    console.error("getProfile error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = { getProfile };
