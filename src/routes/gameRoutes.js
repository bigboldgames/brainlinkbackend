const router = require("express").Router();
const { getDailyChallenge, getArchive, getArchiveByUserId, finishGame } = require("../controllers/gameController");
const { authUser } = require("../middleware/authMiddleware");

router.get("/daily", authUser, getDailyChallenge);
router.get("/archive", authUser, getArchive);
router.get("/archive/:id", authUser, getArchiveByUserId);
router.post("/finish", authUser, finishGame);

module.exports = router;