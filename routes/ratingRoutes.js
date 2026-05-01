const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const ratingController = require("../controllers/ratingController");

const router = express.Router();

router.post("/", authMiddleware, ratingController.addRating);
router.get("/user/:userId", ratingController.getUserRatings);

module.exports = router;
