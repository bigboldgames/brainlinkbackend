const prisma = require("../config/db");

exports.getProfile = async (req, res) => {
  try {
    const id = req.params.id; // UUID from URL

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
      ]
    });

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
    const findUser = rows.find(user => user.id == id);
    console.log('findUser', findUser)
    if (!findUser) return res.status(404).json({ message: "User not found" });


    return res.json({
      id: findUser.id,
      name: findUser.name,
      email: findUser.email,
      avatar: findUser.avatar,
      total_games: findUser.total_games,
      total_stars: findUser.total_stars,
      total_time: findUser.total_time,
      avg_move_time: findUser.avg_move_time,
      // rank
    });
  } catch (err) {
    console.error("Profile error full:", err);
    return res.status(500).json({ message: "Failed to fetch profile" });
  }
};



exports.shareProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({ where: { id }});
    if (!user) return res.status(404).json({ message: "User not found" });

    const rankResult = await prisma.$queryRaw`
      SELECT rnk FROM (
        SELECT id,
               RANK() OVER (
                 ORDER BY total_stars DESC,
                          total_time ASC,
                          total_games DESC,
                          avg_move_time ASC
               ) AS rnk
        FROM "User"
      ) t
      WHERE t.id = ${id}
      LIMIT 1;
    `;

    const rank = (rankResult && rankResult[0] && rankResult[0].rnk) || null;

    return res.json({
      id: user.id,
      name: user.name,
      avatar: user.avatar,
      total_games: user.total_games,
      total_stars: user.total_stars,
      total_time: user.total_time,
      avg_move_time: user.avg_move_time,
      rank
    });
  } catch (err) {
    console.error("Share profile error:", err);
    return res.status(500).json({ message: "Failed to fetch profile" });
  }
};
