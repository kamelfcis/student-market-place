const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const categoryController = require("../controllers/categoryController");

const router = express.Router();

router.get("/", categoryController.getAll);
router.get("/:id", categoryController.getOne);

router.post("/", authMiddleware, categoryController.create);
router.put("/:id", authMiddleware, categoryController.update);
router.delete("/:id", authMiddleware, categoryController.remove);

module.exports = router;
