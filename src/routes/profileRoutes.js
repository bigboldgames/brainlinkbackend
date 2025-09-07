const router = require("express").Router();
const { getProfile, shareProfile } = require("../controllers/profileController");

router.get("/:id", getProfile);
router.get("/share/:id", shareProfile);

module.exports = router;
