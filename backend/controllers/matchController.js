
import mongoose from "mongoose";
import Match from "../models/Match.js";

// GET: सभी Matches
export const getMatches = async (req, res) => {
  try {
    const matches = await Match.find().sort({
      date: 1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET: एक Match
export const getMatchById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Match ID",
      });
    }

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match नहीं मिला।",
      });
    }

    return res.status(200).json({
      success: true,
      data: match,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// POST: नया Match Create
export const createMatch = async (req, res) => {
  try {
    const {
      opponent,
      date,
      time,
      venue,
      format,
      status,
      scorer,
      battingXI,
      bowlingXI,
      playingXI,
    } = req.body;

    if (!opponent || !date) {
      return res.status(400).json({
        success: false,
        message: "Opponent और Match Date जरूरी हैं।",
      });
    }

    const match = await Match.create({
      opponent: opponent.trim(),
      date,
      time: time || "",
      venue: venue || "",
      format: format || "T20",
      status: status || "Upcoming",
      scorer: scorer || "",
      battingXI: Array.isArray(battingXI) ? battingXI : [],
      bowlingXI: Array.isArray(bowlingXI) ? bowlingXI : [],
      playingXI: playingXI || "",
    });

    return res.status(201).json({
      success: true,
      message: "Match सफलतापूर्वक Create हो गया!",
      data: match,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// PUT: Match Update
export const updateMatch = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Match ID",
      });
    }

    const allowedFields = [
      "opponent",
      "date",
      "time",
      "venue",
      "format",
      "status",
      "scorer",
      "battingXI",
      "bowlingXI",
      "playingXI",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.opponent !== undefined) {
      updates.opponent = updates.opponent.trim();
    }

    if (
      updates.battingXI !== undefined &&
      !Array.isArray(updates.battingXI)
    ) {
      return res.status(400).json({
        success: false,
        message: "battingXI एक array होना चाहिए।",
      });
    }

    if (
      updates.bowlingXI !== undefined &&
      !Array.isArray(updates.bowlingXI)
    ) {
      return res.status(400).json({
        success: false,
        message: "bowlingXI एक array होना चाहिए।",
      });
    }

    const match = await Match.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match नहीं मिला।",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Match सफलतापूर्वक Update हो गया!",
      data: match,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE: Match Delete
export const deleteMatch = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Match ID",
      });
    }

    const match = await Match.findByIdAndDelete(id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match नहीं मिला।",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Match सफलतापूर्वक Delete हो गया!",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const getPublicLiveMatches = async (req, res) => {
  try {
    const matches = await Match.find({
      isPublicLiveScore: true,
      status: { $ne: "Completed" },
    }).sort({ date: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      matches,
    });
  } catch (error) {
    console.error("Public live matches error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch public live matches.",
    });
  }
};

export const setPublicLiveScore = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublicLiveScore } = req.body;

    if (typeof isPublicLiveScore !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPublicLiveScore must be true or false.",
      });
    }

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found.",
      });
    }

    if (match.status === "Completed" && isPublicLiveScore) {
      return res.status(400).json({
        success: false,
        message: "Completed match cannot be made public.",
      });
    }

    match.isPublicLiveScore = isPublicLiveScore;
    await match.save();

    return res.status(200).json({
      success: true,
      message: isPublicLiveScore
        ? "Public Live Score enabled."
        : "Public Live Score disabled.",
      match,
    });
  } catch (error) {
    console.error("Public live score permission error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update Live Score permission.",
    });
  }
};

