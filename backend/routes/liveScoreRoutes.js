
import express from "express";

import {
  getLiveScore,
  getPublicLiveScore,
  startLiveScore,
  addDelivery,
  changeBowler,
  undoLastDelivery,
  updateScoringStatus,
  finishInnings,
  startNextInnings,
  completeLiveMatch,
} from "../controllers/liveScoreController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// PUBLIC ROUTE
router.get("/public/:matchId", getPublicLiveScore);

// ADMIN ROUTES
router.get("/:matchId", adminAuth, getLiveScore);
router.post("/start", adminAuth, startLiveScore);
router.post("/:matchId/delivery", adminAuth, addDelivery);
router.patch("/:matchId/bowler", adminAuth, changeBowler);
router.post("/:matchId/undo", adminAuth, undoLastDelivery);
router.patch("/:matchId/status", adminAuth, updateScoringStatus);
router.patch("/:matchId/finish-innings", adminAuth, finishInnings);
router.post("/:matchId/next-innings", adminAuth, startNextInnings);
router.patch("/:matchId/complete", adminAuth, completeLiveMatch);

export default router;
