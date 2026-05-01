const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const favoriteController = require("../controllers/favoriteController");

const router = express.Router();

router.use(authMiddleware);

router.get("/", favoriteController.list);
router.post("/", favoriteController.add);
router.delete("/:productId", favoriteController.remove);

module.exports = router;
