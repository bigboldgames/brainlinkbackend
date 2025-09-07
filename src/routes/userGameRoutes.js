const router = require("express").Router();
const { getRecentGames } = require("../controllers/userGameController");
const { authUser } = require("../middleware/authMiddleware");

// Get last 5 games for a user (protected)
router.get("/:id/recent-games", authUser, getRecentGames);

module.exports = router;
