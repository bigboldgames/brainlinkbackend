const prisma = require("../config/db");

// Create Page
exports.createPage = async (req, res) => {
  const { title, content } = req.body;
  try {
    const page = await prisma.page.create({
      data: { title, content }
    });
    res.json(page);
  } catch (err) {
    console.error("Page create error:", err);
    res.status(500).json({ message: "Failed to create page" });
  }
};

// Get All Pages
exports.getPages = async (req, res) => {
  try {
    const pages = await prisma.page.findMany({ orderBy: { createdAt: "desc" } });
    res.json(pages);
  } catch (err) {
    console.error("Page fetch error:", err);
    res.status(500).json({ message: "Failed to fetch pages" });
  }
};

// Get Single Page
exports.getPageById = async (req, res) => {
  const { id } = req.params;
  try {
    const page = await prisma.page.findUnique({ where: { id: Number(id) } });
    if (!page) return res.status(404).json({ message: "Page not found" });
    res.json(page);
  } catch (err) {
    console.error("Page fetch error:", err);
    res.status(500).json({ message: "Failed to fetch page" });
  }
};

// Update Page
exports.updatePage = async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;
  try {
    const page = await prisma.page.update({
      where: { id: Number(id) },
      data: { title, content }
    });
    res.json(page);
  } catch (err) {
    console.error("Page update error:", err);
    res.status(500).json({ message: "Failed to update page" });
  }
};

// Delete Page
exports.deletePage = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.page.delete({ where: { id: Number(id) } });
    res.json({ success: true });
  } catch (err) {
    console.error("Page delete error:", err);
    res.status(500).json({ message: "Failed to delete page" });
  }
};
