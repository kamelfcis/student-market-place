/**
 * Simple CRUD for product categories.
 */
const db = require("../db");

async function create(req, res) {
  try {
    const { name } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "name is required",
      });
    }

    const [result] = await db.execute(`INSERT INTO categories (name) VALUES (?)`, [
      name.trim(),
    ]);

    return res.status(201).json({
      success: true,
      data: { id: result.insertId, name: name.trim() },
    });
  } catch (err) {
    console.error("category create error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function getAll(req, res) {
  try {
    const [rows] = await db.execute(
      `SELECT id, name, created_at FROM categories ORDER BY name ASC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error("category getAll error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function getOne(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid id" });
    }

    const [rows] = await db.execute(
      `SELECT id, name, created_at FROM categories WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("category getOne error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function update(req, res) {
  try {
    const id = Number(req.params.id);
    const { name } = req.body;
    if (!id || !name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid id and name are required",
      });
    }

    const [result] = await db.execute(
      `UPDATE categories SET name = ? WHERE id = ?`,
      [name.trim(), id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    return res.json({
      success: true,
      data: { id, name: name.trim() },
    });
  } catch (err) {
    console.error("category update error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function remove(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid id" });
    }

    const [result] = await db.execute(`DELETE FROM categories WHERE id = ?`, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    return res.json({ success: true, data: { id, deleted: true } });
  } catch (err) {
    console.error("category delete error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = { create, getAll, getOne, update, remove };
