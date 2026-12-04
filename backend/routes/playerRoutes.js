
import express from "express";

import {
  getPlayers,
  getPlayerById,
  getPlayerCareer,
  createPlayer,
  updatePlayer,
  deletePlayer,
} from "../controllers/playerController.js";

const router = express.Router();

router.get("/", getPlayers);
router.get("/:id/career", getPlayerCareer);
router.get("/:id", getPlayerById);
router.post("/", createPlayer);
router.put("/:id", updatePlayer);
router.delete("/:id", deletePlayer);

export default router;
