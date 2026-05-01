const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const messageController = require("../controllers/messageController");

const router = express.Router();

router.use(authMiddleware);

router.post("/", messageController.sendMessage);
router.get("/", messageController.getMessages);

module.exports = router;
