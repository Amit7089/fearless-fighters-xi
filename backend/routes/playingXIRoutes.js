
import express from "express";

import {
  getAllPlayingXIs,
  getPlayingXIByMatch,
  savePlayingXI,
  deletePlayingXI,
} from "../controllers/playingXIController.js";

const router = express.Router();

// सभी Playing XI
router.get("/", getAllPlayingXIs);

// किसी एक मैच की Playing XI
router.get("/:matchId", getPlayingXIByMatch);

// Playing XI सेव या अपडेट
router.post("/", savePlayingXI);

// Playing XI डिलीट
router.delete("/:matchId", deletePlayingXI);

export default router;
