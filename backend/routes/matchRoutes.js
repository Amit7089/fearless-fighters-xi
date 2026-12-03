
import express from "express";

import {
  getMatches,
  getMatchById,
  createMatch,
  updateMatch,
  deleteMatch,
} from "../controllers/matchController.js";

const router = express.Router();

// सभी Matches
router.get("/", getMatches);

// एक Match
router.get("/:id", getMatchById);

// नया Match
router.post("/", createMatch);

// Match Update
router.put("/:id", updateMatch);

// Match Delete
router.delete("/:id", deleteMatch);

export default router;
