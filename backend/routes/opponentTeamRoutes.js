import express from "express";
import {
  createOpponentInvite,
  getOpponentRegistrationForm,
  submitOpponentTeam,
  getOpponentSubmissions,
  updateOpponentSubmissionStatus,
   getApprovedOpponentRoster,
   debugOpponentRoster,
   repairOpponentRoster

} from "../controllers/opponentTeamController.js";

const router = express.Router();

// Admin endpoints
router.post("/invite/:matchId", createOpponentInvite);
router.get("/match/:matchId", getOpponentSubmissions);
router.patch("/:submissionId/status", updateOpponentSubmissionStatus);
router.get("/roster/:matchId", getApprovedOpponentRoster);

// Public endpoints
router.get("/form/:token", getOpponentRegistrationForm);
router.post("/submit/:token", submitOpponentTeam);
router.get("/debug-roster/:matchId", debugOpponentRoster);
router.post("/repair-roster/:matchId", repairOpponentRoster);

export default router;