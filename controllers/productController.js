/**
 * Products + optional image URLs stored in the images table.
 */
const db = require("../db");

async function insertImages(productId, imageUrls) {
  if (!Array.isArray(imageUrls) || imageUrls.length === 0) return;
  for (let i = 0; i < imageUrls.length; i++) {
    const url = String(imageUrls[i]).trim();
    if (!url) continue;
    await db.execute(
      `INSERT INTO images (product_id, image_url, sort_order) VALUES (?, ?, ?)`,
      [productId, url, i]
    );
  }
}

async function create(req, res) {
  try {
    const { title, description, price, category_id, images } = req.body;
    const seller_id = req.user.id;

    if (!title || price === undefined || price === null) {
      return res.status(400).json({
        success: false,
        message: "title and price are required",
      });
    }

    const priceNum = Number(price);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      return res.status(400).json({
        success: false,
        message: "price must be a valid non-negative number",
      });
    }

    const catId =
      category_id === undefined || category_id === null || category_id === ""
        ? null
        : Number(category_id);

    const [result] = await db.execute(
      `INSERT INTO products (seller_id, category_id, title, description, price)
       VALUES (?, ?, ?, ?, ?)`,
      [
        seller_id,
        catId,
        title.trim(),
        description != null ? String(description) : null,
        priceNum,
      ]
    );

    const productId = result.insertId;
    await insertImages(productId, images);

    const [rows] = await db.execute(`SELECT * FROM products WHERE id = ?`, [productId]);
    const [imgs] = await db.execute(
      `SELECT id, image_url, sort_order FROM images WHERE product_id = ? ORDER BY sort_order, id`,
      [productId]
    );

    return res.status(201).json({
      success: true,
      data: { ...rows[0], images: imgs },
    });
  } catch (err) {
    console.error("product create error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function getAll(req, res) {
  try {
    const [rows] = await db.execute(
      `SELECT p.id, p.seller_id, p.category_id, p.title, p.description, p.price, p.status,
              p.created_at, p.updated_at,
              u.full_name AS seller_name,
              c.name AS category_name
       FROM products p
       LEFT JOIN users u ON u.id = p.seller_id
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.created_at DESC`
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

    const data = rows.map((p) => ({
      ...p,
      images: imageMap[p.id] || [],
    }));

    return res.json({ success: true, data });
  } catch (err) {
    console.error("product getAll error:", err);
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
      `SELECT p.*, u.full_name AS seller_name, u.email AS seller_email,
              c.name AS category_name
       FROM products p
       LEFT JOIN users u ON u.id = p.seller_id
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    const [imgs] = await db.execute(
      `SELECT id, image_url, sort_order FROM images WHERE product_id = ? ORDER BY sort_order, id`,
      [id]
    );

    return res.json({
      success: true,
      data: { ...rows[0], images: imgs },
    });
  } catch (err) {
    console.error("product getOne error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

async function update(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "Invalid id" });
    }

    const [own] = await db.execute(
      `SELECT id FROM products WHERE id = ? AND seller_id = ?`,
      [id, req.user.id]
    );
    if (own.length === 0) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own products",
      });
    }

    const { title, description, price, category_id, status, images } = req.body;
    const fields = [];
    const values = [];

    if (title !== undefined) {
      fields.push("title = ?");
      values.push(String(title).trim());
    }
    if (description !== undefined) {
      fields.push("description = ?");
      values.push(description == null ? null : String(description));
    }
    if (price !== undefined) {
      const priceNum = Number(price);
      if (Number.isNaN(priceNum) || priceNum < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid price",
        });
      }
      fields.push("price = ?");
      values.push(priceNum);
    }
    if (category_id !== undefined) {
      fields.push("category_id = ?");
      values.push(
        category_id === null || category_id === "" ? null : Number(category_id)
      );
    }
    if (status !== undefined) {
      fields.push("status = ?");
      values.push(String(status));
    }

    if (fields.length > 0) {
      values.push(id);
      await db.execute(
        `UPDATE products SET ${fields.join(", ")} WHERE id = ?`,
        values
      );
    }

    if (images !== undefined) {
      await db.execute(`DELETE FROM images WHERE product_id = ?`, [id]);
      await insertImages(id, images);
    }

    return getOne(req, res);
  } catch (err) {
    console.error("product update error:", err);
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

    const [own] = await db.execute(
      `SELECT id FROM products WHERE id = ? AND seller_id = ?`,
      [id, req.user.id]
    );
    if (own.length === 0) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own products",
      });
    }

    const [result] = await db.execute(`DELETE FROM products WHERE id = ?`, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    return res.json({ success: true, data: { id, deleted: true } });
  } catch (err) {
    console.error("product delete error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

module.exports = { create, getAll, getOne, update, remove };
