const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const productController = require("../controllers/productController");

const router = express.Router();

// Anyone can browse
router.get("/", productController.getAll);
router.get("/:id", productController.getOne);

// Seller actions
router.post("/", authMiddleware, productController.create);
router.put("/:id", authMiddleware, productController.update);
router.delete("/:id", authMiddleware, productController.remove);

module.exports = router;
