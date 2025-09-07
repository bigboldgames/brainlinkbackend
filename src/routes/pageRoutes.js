const router = require("express").Router();
const {
  createPage,
  getPages,
  getPageById,
  updatePage,
  deletePage
} = require("../controllers/pageController");
const { authAdmin } = require("../middleware/authMiddleware");

// Admin Protected
router.post("/", authAdmin, createPage);
router.get("/", authAdmin, getPages);
router.get("/:id", authAdmin, getPageById);
router.put("/:id", authAdmin, updatePage);
router.delete("/:id", authAdmin, deletePage);

module.exports = router;
