const router = require("express").Router();
const { adminLogin, createLevel, updateLevel, deleteLevel, getAllLevels } = require("../controllers/adminController");
const { authAdmin } = require("../middleware/authMiddleware");

router.post("/login", adminLogin);
router.post("/levels", authAdmin, createLevel);
router.put("/levels/:id", authAdmin, updateLevel);
router.delete("/levels/:id", authAdmin, deleteLevel);
router.get("/levels", authAdmin, getAllLevels);

module.exports = router;
