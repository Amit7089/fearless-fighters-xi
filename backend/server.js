
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";

import connectDB from "./config/db.js";
import playerRoutes from "./routes/playerRoutes.js";
import playingXIRoutes from "./routes/playingXIRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import liveScoreRoutes from "./routes/liveScoreRoutes.js";
import opponentTeamRoutes from "./routes/opponentTeamRoutes.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";

dotenv.config();

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));

// Main API routes
app.use("/api/players", playerRoutes);
app.use("/api/playing-xi", playingXIRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/live-score", liveScoreRoutes);
app.use("/api/opponent-teams", opponentTeamRoutes);
app.use("/api/admin/auth", adminAuthRoutes);

// Home route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Fearless Fighters XI API is running!",
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`FF XI Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
