
import crypto from "crypto";
import mongoose from "mongoose";

import Match from "../models/Match.js";
import OpponentTeamSubmission from "../models/OpponentTeamSubmission.js";
import OpponentRoster from "../models/OpponentRoster.js";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Admin: kisi match ke liye registration link generate karein
export const createOpponentInvite = async (req, res) => {
  try {
    const { matchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        message: "Invalid match ID.",
      });
    }

    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");

    const submission = await OpponentTeamSubmission.create({
      matchId: match._id,
      tokenHash: hashToken(token),
      expiresAt: new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      ),
    });

    const frontendUrl = (
      process.env.CLIENT_URL || "http://localhost:5173"
    ).replace(/\/$/, "");

    return res.status(201).json({
      success: true,
      message: "Registration link generated successfully.",
      link: `${frontendUrl}/team-register/${token}`,
      expiresAt: submission.expiresAt,
    });
  } catch (error) {
    console.error("Create Opponent Invite:", error);

    return res.status(500).json({
      message: "Unable to generate registration link.",
      error: error.message,
    });
  }
};

// Public: token se match ki details load karein
export const getOpponentRegistrationForm = async (req, res) => {
  try {
    const { token } = req.params;

    const submission = await OpponentTeamSubmission.findOne({
      tokenHash: hashToken(token),
    });

    if (!submission || submission.expiresAt < new Date()) {
      return res.status(404).json({
        message: "This registration link is invalid or expired.",
      });
    }

    if (submission.submittedAt) {
      return res.status(409).json({
        message: "Team details have already been submitted.",
      });
    }

    const match = await Match.findById(submission.matchId).select(
      "opponent date time venue format"
    );

    if (!match) {
      return res.status(404).json({
        message: "Match not found.",
      });
    }

    return res.json({
      success: true,
      match: {
        opponent: match.opponent,
        date: match.date,
        time: match.time,
        venue: match.venue,
        format: match.format,
      },
    });
  } catch (error) {
    console.error("Get Opponent Form:", error);

    return res.status(500).json({
      message: "Unable to load registration form.",
      error: error.message,
    });
  }
};

// Public: opponent team apni details submit kare
export const submitOpponentTeam = async (req, res) => {
  try {
    const { token } = req.params;

    const {
      teamName,
      captain,
      viceCaptain,
      wicketkeeper,
      contactNumber,
      players,
    } = req.body;

    const submission = await OpponentTeamSubmission.findOne({
      tokenHash: hashToken(token),
    });

    if (!submission || submission.expiresAt < new Date()) {
      return res.status(404).json({
        message: "This registration link is invalid or expired.",
      });
    }

    if (submission.submittedAt) {
      return res.status(409).json({
        message: "This team has already been submitted.",
      });
    }

    if (!teamName?.trim()) {
      return res.status(400).json({
        message: "Team name is required.",
      });
    }

    if (
      !Array.isArray(players) ||
      players.length < 1 ||
      players.length > 11
    ) {
      return res.status(400).json({
        message: "Please enter between 1 and 11 players.",
      });
    }

    const cleanPlayers = players
      .map((name) => String(name || "").trim())
      .filter(Boolean);

    if (cleanPlayers.length !== players.length) {
      return res.status(400).json({
        message: "Every player must have a name.",
      });
    }

    const normalized = cleanPlayers.map((name) =>
      name.toLowerCase()
    );

    if (new Set(normalized).size !== normalized.length) {
      return res.status(400).json({
        message: "Duplicate player names are not allowed.",
      });
    }

    const isSelectedPlayer = (name) =>
      !name ||
      cleanPlayers.some(
        (player) =>
          player.toLowerCase() ===
          String(name).trim().toLowerCase()
      );

    if (
      !captain?.trim() ||
      !isSelectedPlayer(captain) ||
      !isSelectedPlayer(viceCaptain) ||
      !isSelectedPlayer(wicketkeeper)
    ) {
      return res.status(400).json({
        message:
          "Captain, Vice-Captain and Wicketkeeper must be selected from submitted players.",
      });
    }

    if (
      viceCaptain &&
      viceCaptain.trim().toLowerCase() ===
        captain.trim().toLowerCase()
    ) {
      return res.status(400).json({
        message:
          "Captain and Vice-Captain must be different.",
      });
    }

    submission.teamName = teamName.trim();
    submission.captain = captain.trim();
    submission.viceCaptain = viceCaptain?.trim() || "";
    submission.wicketkeeper = wicketkeeper?.trim() || "";
    submission.contactNumber = String(
      contactNumber || ""
    ).trim();

    submission.players = cleanPlayers;
    submission.status = "Pending";
    submission.submittedAt = new Date();

    await submission.save();

    return res.status(201).json({
      success: true,
      message:
        "Team details submitted successfully. Waiting for admin approval.",
    });
  } catch (error) {
    console.error("Submit Opponent Team:", error);

    return res.status(500).json({
      message: "Unable to submit team details.",
      error: error.message,
    });
  }
};

// Admin: match ki submissions dekhein
export const getOpponentSubmissions = async (req, res) => {
  try {
    const { matchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        message: "Invalid match ID.",
      });
    }

    const submissions = await OpponentTeamSubmission.find({
      matchId,
      submittedAt: { $ne: null },
    }).select("-tokenHash");

    return res.json({
      success: true,
      data: submissions,
    });
  } catch (error) {
    console.error("Get Opponent Submissions:", error);

    return res.status(500).json({
      message: "Unable to fetch submissions.",
      error: error.message,
    });
  }
};

// Admin: submission approve/reject kare
export const updateOpponentSubmissionStatus = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(submissionId)) {
      return res.status(400).json({
        message: "Invalid submission ID.",
      });
    }

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected.",
      });
    }

    const submission =
      await OpponentTeamSubmission.findById(submissionId);

    if (!submission || !submission.submittedAt) {
      return res.status(404).json({
        message: "Submitted team not found.",
      });
    }

    if (
      !Array.isArray(submission.players) ||
      submission.players.length === 0
    ) {
      return res.status(400).json({
        message: "Opponent team has no registered players.",
      });
    }

    if (status === "Approved") {
      const cleanPlayers = submission.players
        .map((name) => String(name || "").trim())
        .filter(Boolean);

      if (cleanPlayers.length !== submission.players.length) {
        return res.status(400).json({
          message: "Opponent roster contains an invalid player name.",
        });
      }

      const normalized = cleanPlayers.map((name) =>
        name.toLowerCase()
      );

      if (new Set(normalized).size !== normalized.length) {
        return res.status(400).json({
          message: "Duplicate player names are not allowed.",
        });
      }

      // Match ke liye opponent roster create/update karo.
      // Mongoose har playerEntries subdocument ko stable _id deta hai.
      await OpponentRoster.findOneAndUpdate(
        {
          matchId: submission.matchId,
        },
        {
          $set: {
            submissionId: submission._id,
            teamName: submission.teamName,
            captain: submission.captain,
            viceCaptain: submission.viceCaptain,
            wicketkeeper: submission.wicketkeeper,

            players: cleanPlayers,

            playerEntries: cleanPlayers.map((name) => ({
              name,
            })),
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );
    } else {
      // Sirf isi submission ka roster remove hoga.
      // Kisi doosri approved submission ka roster delete nahi hoga.
      await OpponentRoster.deleteOne({
        matchId: submission.matchId,
        submissionId: submission._id,
      });
    }

    submission.status = status;
    await submission.save();

    return res.json({
      success: true,
      message:
        status === "Approved"
          ? "Team approved and opponent roster saved successfully."
          : "Team rejected successfully.",
      submission,
    });
  } catch (error) {
    console.error("Update Opponent Submission:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update submission status.",
      error: error.message,
    });
  }
};
// Admin: approved opponent roster ke player IDs load karein
export const getApprovedOpponentRoster = async (req, res) => {
  try {
    const { matchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID.",
      });
    }

    const roster = await OpponentRoster.findOne({ matchId });

    if (!roster) {
      return res.status(404).json({
        success: false,
        message: "Approved opponent roster not found.",
      });
    }

    return res.json({
      success: true,
      data: {
        teamName: roster.teamName,
        captain: roster.captain,
        viceCaptain: roster.viceCaptain,
        wicketkeeper: roster.wicketkeeper,
        players: roster.playerEntries.map((player) => ({
          _id: player._id,
          name: player.name,
        })),
      },
    });
  } catch (error) {
    console.error("Get Approved Opponent Roster:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load opponent roster.",
      error: error.message,
    });
  }
};

export const debugOpponentRoster = async (req, res) => {
  try {
    const { matchId } = req.params;

    const submissions = await OpponentTeamSubmission.find({
      matchId,
    }).select("teamName players status submittedAt");

    const roster = await OpponentRoster.findOne({
      matchId,
    }).select("teamName players playerEntries");

    return res.json({
      success: true,
      submissions,
      roster,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const repairOpponentRoster = async (req, res) => {
  try {
    const { matchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID",
      });
    }

    const roster = await OpponentRoster.findOne({ matchId });

    if (!roster) {
      return res.status(404).json({
        success: false,
        message: "Roster not found",
      });
    }

    if (roster.playerEntries?.length > 0) {
      return res.json({
        success: true,
        message: "Player entries already exist",
        count: roster.playerEntries.length,
      });
    }

    const names = (roster.players || [])
      .map((name) => String(name || "").trim())
      .filter(Boolean);

    if (names.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No player names found",
      });
    }

    roster.playerEntries = names.map((name) => ({ name }));

    await roster.save();

    return res.json({
      success: true,
      message: "Opponent roster repaired successfully",
      count: roster.playerEntries.length,
      players: roster.playerEntries.map((player) => ({
        _id: player._id,
        name: player.name,
      })),
    });
  } catch (error) {
    console.error("Repair Opponent Roster:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to repair roster",
      error: error.message,
    });
  }
};
