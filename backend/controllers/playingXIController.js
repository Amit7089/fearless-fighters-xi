
import mongoose from "mongoose";
import PlayingXI from "../models/PlayingXI.js";

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

// GET: सभी मैचों की Playing XI
export const getAllPlayingXIs = async (req, res) => {
  try {
    const lineups = await PlayingXI.find()
      .populate("selectedIds", "name jersey role photo")
      .populate("captain", "name jersey role")
      .populate("viceCaptain", "name jersey role")
      .populate("wicketkeeper", "name jersey role")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      data: lineups,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET: किसी एक मैच की Playing XI
export const getPlayingXIByMatch = async (req, res) => {
  try {
    const { matchId } = req.params;

    const lineup = await PlayingXI.findOne({ matchId })
      .populate("selectedIds", "name jersey role photo")
      .populate("captain", "name jersey role")
      .populate("viceCaptain", "name jersey role")
      .populate("wicketkeeper", "name jersey role");

    if (!lineup) {
      return res.status(404).json({
        success: false,
        message: "इस मैच की Playing XI अभी सेव नहीं है।",
      });
    }

    res.status(200).json({
      success: true,
      data: lineup,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE / UPDATE: Playing XI सेव करें
export const savePlayingXI = async (req, res) => {
  try {
    const {
      matchId,
      selectedIds,
      captain,
      viceCaptain,
      wicketkeeper,
    } = req.body;

    if (
      !matchId ||
      !Array.isArray(selectedIds) ||
      selectedIds.length !== 11 ||
      !captain ||
      !viceCaptain ||
      !wicketkeeper
    ) {
      return res.status(400).json({
        success: false,
        message: "11 players, captain, vice-captain और wicketkeeper जरूरी हैं।",
      });
    }

    if (new Set(selectedIds.map(String)).size !== 11) {
      return res.status(400).json({
        success: false,
        message: "एक ही खिलाड़ी को दो बार select नहीं कर सकते।",
      });
    }

    if (String(captain) === String(viceCaptain)) {
      return res.status(400).json({
        success: false,
        message: "Captain और Vice-Captain अलग होने चाहिए।",
      });
    }

    const ids = [
      ...selectedIds,
      captain,
      viceCaptain,
      wicketkeeper,
    ];

    if (!ids.every(isValidObjectId)) {
      return res.status(400).json({
        success: false,
        message: "एक या अधिक Player IDs valid नहीं हैं।",
      });
    }

    if (
      !selectedIds.map(String).includes(String(captain)) ||
      !selectedIds.map(String).includes(String(viceCaptain)) ||
      !selectedIds.map(String).includes(String(wicketkeeper))
    ) {
      return res.status(400).json({
        success: false,
        message: "Captain, Vice-Captain और Wicketkeeper चुने गए 11 खिलाड़ियों में होने चाहिए।",
      });
    }

    const lineup = await PlayingXI.findOneAndUpdate(
      { matchId: String(matchId) },
      {
        matchId: String(matchId),
        selectedIds,
        captain,
        viceCaptain,
        wicketkeeper,
        savedAt: new Date(),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Playing XI सफलतापूर्वक सेव हो गई!",
      data: lineup,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE: किसी मैच की Playing XI हटाएँ
export const deletePlayingXI = async (req, res) => {
  try {
    const { matchId } = req.params;

    const lineup = await PlayingXI.findOneAndDelete({ matchId });

    if (!lineup) {
      return res.status(404).json({
        success: false,
        message: "Playing XI नहीं मिली।",
      });
    }

    res.status(200).json({
      success: true,
      message: "Playing XI हटा दी गई है।",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
