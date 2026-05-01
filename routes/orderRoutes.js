const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const orderController = require("../controllers/orderController");

const router = express.Router();

router.get("/", authMiddleware, orderController.getMyOrders);
router.post("/", authMiddleware, orderController.create);

module.exports = router;
