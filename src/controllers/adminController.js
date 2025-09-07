const prisma = require("../config/db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

// Admin Login
exports.adminLogin = async (req, res) => {
    const { email, password } = req.body;
    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.status(401).json({ message: "Wrong password" });

    const token = jwt.sign({ id: admin.id, isAdmin: true }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token });
};

// Create Level
exports.createLevel = async (req, res) => {
    const { date, words, categories } = req.body;
    const level = await prisma.level.create({ data: { date: new Date(date), words, categories } });
    res.json(level);
};

// Update Level
exports.updateLevel = async (req, res) => {
    const { id } = req.params;
    const { date, words, categories } = req.body;
    const level = await prisma.level.update({ where: { id: Number(id) }, data: { 
        date: date ? new Date(date) : undefined,
        words, categories
     } });
    res.json(level);
};

// Delete Level
exports.deleteLevel = async (req, res) => {
    const { id } = req.params;
    await prisma.level.delete({ where: { id: Number(id) } });
    res.json({ success: true });
};

// All Levels
exports.getAllLevels = async (req, res) => {
    const levels = await prisma.level.findMany({ orderBy: { date: "desc" } });
    res.json(levels);
};
