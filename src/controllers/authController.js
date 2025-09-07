const prisma = require("../config/db");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
  try {
    console.log("=== LOGIN REQUEST DEBUG ===");
    console.log("Method:", req.method);
    console.log("URL:", req.url);
    console.log("Headers:", req.headers);
    console.log("Raw Body:", req.body);
    console.log("Body Type:", typeof req.body);
    console.log("Body Keys:", Object.keys(req.body || {}));
    console.log("Avatar received:", req.body?.avatar);
    console.log("===========================");
    
    const { email, name, provider, avatar } = req.body;

    // Input validation
    if (!name || !provider) {
      return res.status(400).json({ 
        message: "Name and provider are required" 
      });
    }

    if (provider !== "guest" && !email) {
      return res.status(400).json({ 
        message: "Email is required for social login" 
      });
    }

    // Check JWT_SECRET
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET environment variable is not set");
      return res.status(500).json({ 
        message: "Server configuration error" 
      });
    }

    let user;

    // 🔹 Guest Login (no email)
    if (provider === "guest") {
      // Check if guest with same name already exists
      const existingGuest = await prisma.user.findFirst({
        where: { 
          name: name,
          provider: "guest",
          email: null
        }
      });

      if (existingGuest) {
        user = existingGuest;
      } else {
        user = await prisma.user.create({
          data: { name, provider: "guest", avatar }
        });
      }

    } else {
      // 🔹 Social Login (Google/Facebook)
      user = await prisma.user.findUnique({ where: { email } });

      if (!user) {
        // Case 1: Social login new user
        user = await prisma.user.create({
          data: { name, email, provider, avatar }
        });
      } else if (user.provider === "guest" && !user.email) {
        // Case 2: Guest → Social Upgrade (merge on same user)
        user = await prisma.user.update({
          where: { id: user.id },
          data: { provider, email, name, avatar }
        });
      } else {
        // Case 3: Email already linked with another account
        // (optional edge-case handling: merge guest data if exists)
        const guest = await prisma.user.findFirst({
          where: { name, provider: "guest" }
        });

        if (guest) {
          // Migrate guest's progress → social account
          await prisma.userLevel.updateMany({
            where: { userId: guest.id },
            data: { userId: user.id }
          });

          await prisma.user.update({
            where: { id: user.id },
            data: {
              total_games: user.total_games + guest.total_games,
              total_stars: user.total_stars + guest.total_stars,
              total_time: user.total_time + guest.total_time,
              avg_move_time:
                (user.total_time + guest.total_time) /
                (user.total_games + guest.total_games || 1)
            }
          });

          // delete guest account
          await prisma.user.delete({ where: { id: guest.id } });
        }
      }
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({ token, user });

  } catch (err) {
    console.error("Login error:", err);
    
    // Handle specific Prisma errors
    if (err.code === 'P2002') {
      return res.status(400).json({ 
        message: "Email already exists with different provider" 
      });
    }
    
    if (err.code === 'P2025') {
      return res.status(404).json({ 
        message: "User not found" 
      });
    }

    // Handle database connection errors
    if (err.code === 'P1001') {
      return res.status(500).json({ 
        message: "Database connection failed" 
      });
    }

    return res.status(500).json({ 
      message: "Login failed. Please try again." 
    });
  }
};
