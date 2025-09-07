// src/controllers/userGameController.js
const prisma = require("../config/db");

exports.getRecentGames = async (req, res) => {
  try {
    const { id } = req.params;           // user id from url
    const requesterId = req.user?.id;    // from auth middleware

    // optional: allow only the user themself (or admin). If you want public, remove check.
    if (!requesterId) {
      return res.status(401).json({ message: "No token" });
    }
    if (requesterId !== id) {
      // optional: allow admins — if you have admin flag in token
      const decoded = req.user;
      if (!decoded.isAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }
    }

    // fetch last 5 user_level records for this user, include level to get date
    const userLevels = await prisma.userLevel.findMany({
      where: { userId: id },
      include: { level: true },
      orderBy: { created_at: "desc" },
      take: 5
    });

    // helper to check if a level date equals today (UTC)
    const isSameDateAsToday = (dt) => {
      if (!dt) return false;
      const d = new Date(dt);
      const today = new Date();
      return d.getUTCFullYear() === today.getUTCFullYear() &&
             d.getUTCMonth() === today.getUTCMonth() &&
             d.getUTCDate() === today.getUTCDate();
    };

    const result = userLevels.map(ul => {
      const levelDate = ul.level?.date ? new Date(ul.level.date) : new Date(ul.created_at);
      const dateStr = levelDate.toISOString().split("T")[0]; // YYYY-MM-DD

      return {
        id: `g${ul.id}`,                       // prefix 'g' as in your example (optional)
        date: dateStr,
        type: isSameDateAsToday(levelDate) ? "Daily" : "Archive",
        time: ul.time_taken ?? 0,
        moves: ul.moves ?? 0,
        hints: ul.hints ?? 0,
        stars: ul.stars ?? 0
      };
    });

    return res.json(result);
  } catch (err) {
    console.error("getRecentGames error:", err);
    return res.status(500).json({ message: "Failed to fetch recent games" });
  }
};
