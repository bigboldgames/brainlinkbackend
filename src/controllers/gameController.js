const prisma = require("../config/db");

// 📌 Daily Challenge
exports.getDailyChallenge = async (req, res) => {
    console.log("daily challange request", req.header)
    const today = new Date().toISOString().split("T")[0];
    const level = await prisma.level.findUnique({ where: { date: new Date(today) } });
    res.json(level);
};

// 📌 Archive List
exports.getArchive = async (req, res) => {
    const today = new Date().toISOString().split("T")[0];
    const levels = await prisma.level.findMany({
        where: { date: { lt: new Date(today) } },
        orderBy: { date: "desc" }
    });

    const userId = req.user.id;
    const userLevels = await prisma.userLevel.findMany({ where: { userId } });

    const archive = levels.map(l => ({
        ...l,
        stars: userLevels.find(u => u.levelId === l.id)?.stars || 0
    }));

    res.json(archive);
};

// 📌 Archive List by User ID
exports.getArchiveByUserId = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id; // ✅ safe access
    
        if (!userId) {
          return res.status(401).json({ message: "Unauthorized: user not found" });
        }
        console.log("level id ", id, userId);
        const levelId = parseInt(id, 10);
        if (isNaN(levelId)) {
          return res.status(400).json({ message: "Invalid level ID" });
        }
    
        // ✅ Level nikalna
        const level = await prisma.level.findUnique({
          where: { id: levelId }
        });
    
        if (!level) {
          return res.status(404).json({ message: "Level not found" });
        }
    
        const today = new Date().toISOString().split("T")[0];
        if (new Date(level.date) >= new Date(today)) {
          return res.status(400).json({ message: "This level is not in archive yet" });
        }
    
        // ✅ User stars
        const userLevel = await prisma.userLevel.findFirst({
          where: { userId, levelId: level.id }
        });
    
        res.json({
          ...level,
          stars: userLevel?.stars || 0
        });
    
      } catch (err) {
        console.error("getArchiveById error:", err);
        res.status(500).json({ message: "Server error", error: err.message });
      }
};

// 📌 Game Finish
exports.finishGame = async (req, res) => {
    try {
      const userId = req.user.id; // from auth middleware
      const { levelId, stars, time_taken, moves = 0, hints = 0, type = "Archive" } = req.body;
  
      if (!levelId || typeof stars !== "number" || typeof time_taken !== "number") {
        return res.status(400).json({ message: "Missing required fields: levelId, stars, time_taken" });
      }
  
      // create user_level record
      const userLevel = await prisma.userLevel.create({
        data: {
          userId,
          levelId: Number(levelId),
          stars: Number(stars),
          time_taken: Number(time_taken),
          moves: Number(moves),
          hints: Number(hints),
          type: String(type)
        }
      });
  
      // update aggregated user stats
      const user = await prisma.user.findUnique({ where: { id: userId } });
  
      // Avoid divide-by-zero; compute new avg_move_time as weighted average (optional)
      const newTotalGames = (user.total_games || 0) + 1;
      const newTotalTime = (user.total_time || 0) + Number(time_taken);
      const newTotalStars = (user.total_stars || 0) + Number(stars);
      // recompute avg_move_time (overall) — based on previous total_time and total_games
      const newAvgMoveTime = newTotalTime / newTotalGames;
  
      await prisma.user.update({
        where: { id: userId },
        data: {
          total_games: newTotalGames,
          total_stars: newTotalStars,
          total_time: newTotalTime,
          avg_move_time: newAvgMoveTime
        }
      });
  
      return res.json({ success: true, userLevel });
    } catch (err) {
      console.error("finishGame error:", err);
      return res.status(500).json({ message: "Failed to save game result" });
    }
};
