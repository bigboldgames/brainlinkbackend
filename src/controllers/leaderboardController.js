const prisma = require("../config/db");

exports.getLeaderboard = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit || "50", 10);
    
        const users = await prisma.user.findMany({
          select: {
            id: true,
            name: true,
            avatar: true,        // include avatar
            total_games: true,
            total_stars: true,
            total_time: true,
            avg_move_time: true
          },
          orderBy: [
            { total_stars: "desc" },
            { total_time: "asc" },
            { total_games: "desc" },
            { avg_move_time: "asc" }
          ],
          take: limit
        });
    
        // compute rank (dense-like behavior)
        let lastKey = null;
        let lastRank = 0;
        let index = 0;
    
        const rows = users.map(u => {
          index += 1;
          const key = `${u.total_stars}|${u.total_time}|${u.total_games}|${u.avg_move_time}`;
          if (key !== lastKey) {
            lastRank = index;
            lastKey = key;
          }
          return { ...u, rank: lastRank };
        });
    
        return res.json(rows);
      } catch (err) {
        console.error("Leaderboard error:", err);
        return res.status(500).json({ message: "Failed to fetch leaderboard" });
      }
};
