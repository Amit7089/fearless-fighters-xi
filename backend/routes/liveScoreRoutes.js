
import express from "express";

import {
  getLiveScore,
  startLiveScore,
  addDelivery,
  changeBowler,
  undoLastDelivery,
  updateScoringStatus,
  finishInnings,
  startNextInnings,
  completeLiveMatch,
} from "../controllers/liveScoreController.js";

const router = express.Router();

// Get score of a match
router.get("/:matchId", getLiveScore);

// Start live scoring
router.post("/start", startLiveScore);

// Add ball-by-ball delivery
router.post("/:matchId/delivery", addDelivery);

// Change bowler after an over
router.patch("/:matchId/bowler", changeBowler);

// Undo last delivery
router.post("/:matchId/undo", undoLastDelivery);

// Pause or resume scoring
router.patch("/:matchId/status", updateScoringStatus);

// Finish current innings
router.patch("/:matchId/finish-innings", finishInnings);

// Start next innings
router.post("/:matchId/next-innings", startNextInnings);

// Complete match
router.patch("/:matchId/complete", completeLiveMatch);

export default router;
