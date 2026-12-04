
import express from "express";

import {
  getMatches,
  getMatchById,
  createMatch,
  updateMatch,
  deleteMatch,
  getPublicLiveMatches,
  setPublicLiveScore,
} from "../controllers/matchController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// =====================================
// PUBLIC ROUTES (No login required)
// =====================================

// All matches - visible to everyone
router.get("/", getMatches);

// Public Live Score - only admin-enabled matches
router.get("/public-live", getPublicLiveMatches);

// Single match details - public
router.get("/:id", getMatchById);


// =====================================
// ADMIN-ONLY ROUTES (Login required)
// =====================================

// Create new match
router.post("/", adminAuth, createMatch);

// Enable / Disable Public Live Score
router.patch("/:id/public-live", adminAuth, setPublicLiveScore);

// Update match
router.put("/:id", adminAuth, updateMatch);

// Delete match
router.delete("/:id", adminAuth, deleteMatch);

export default router;
