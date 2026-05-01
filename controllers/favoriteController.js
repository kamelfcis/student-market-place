/**
 * Save/remove liked products for the logged-in user.
 */
const db = require("../db");

async function add(req, res) {
  try {
    const { product_id } = req.body;
    const user_id = req.user.id;

    if (product_id === undefined || product_id === null) {
      return res.status(400).json({
        success: false,
        message: "product_id is required",
      });
    }

    const pid = Number(product_id);
    if (!pid) {
      return res.status(400).json({
        success: false,
        message: "Invalid product_id",
      });
    }

    const [prods] = await db.execute(`SELECT id FROM products WHERE id = ?`, [pid]);
    if (prods.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    try {
      await db.execute(
        `INSERT INTO favorites (user_id, product_id) VALUES (?, ?)`,
        [user_id, pid]
      );
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          success: false,
          message: "Already in favorites",
        });
      }
      throw err;
    }

    return res.status(201).json({
      success: true,
      data: { user_id, product_id: pid },
    });
  } catch (err) {
    console.error("favorite add error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function remove(req, res) {
  try {
    const pid = Number(req.params.productId);
    const user_id = req.user.id;

    if (!pid) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }

    const [result] = await db.execute(
      `DELETE FROM favorites WHERE user_id = ? AND product_id = ?`,
      [user_id, pid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found",
      });
    }

    return res.json({
      success: true,
      data: { product_id: pid, removed: true },
    });
  } catch (err) {
    console.error("favorite remove error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function list(req, res) {
  try {
    const user_id = req.user.id;

    const [rows] = await db.execute(
      `SELECT f.id AS favorite_id, f.created_at AS favorited_at,
              p.id, p.seller_id, p.category_id, p.title, p.description, p.price, p.status,
              p.created_at, p.updated_at
       FROM favorites f
       JOIN products p ON p.id = f.product_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [user_id]
    );

    const ids = rows.map((r) => r.id);
    let imageMap = {};
    if (ids.length > 0) {
      const placeholders = ids.map(() => "?").join(",");
      const [imgRows] = await db.execute(
        `SELECT id, product_id, image_url, sort_order FROM images
         WHERE product_id IN (${placeholders}) ORDER BY product_id, sort_order, id`,
        ids
      );
      for (const img of imgRows) {
        if (!imageMap[img.product_id]) imageMap[img.product_id] = [];
        imageMap[img.product_id].push({
          id: img.id,
          image_url: img.image_url,
          sort_order: img.sort_order,
        });
      }
    }

    const data = rows.map((row) => {
      const { favorite_id, favorited_at, ...product } = row;
      return {
        favorite_id,
        favorited_at,
        product: { ...product, images: imageMap[product.id] || [] },
      };
    });

    return res.json({ success: true, data });
  } catch (err) {
    console.error("favorite list error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = { add, remove, list };
