import mongoose from "mongoose";
import PlayingXI from "../models/PlayingXI.js";
import Player from "../models/Player.js";
import OpponentRoster from "../models/OpponentRoster.js";

const populateHomeLineup = (query) =>
  query
    .populate("selectedIds", "name jersey role photo")
    .populate("captain", "name jersey role")
    .populate("viceCaptain", "name jersey role")
    .populate("wicketkeeper", "name jersey role");

const formatLineup = async (lineup) => {
  if (!lineup) return null;

  const roster = await OpponentRoster.findOne({
    matchId: String(lineup.matchId),
  });

  const rosterPlayers = roster?.playerEntries || [];

  const opponentIds = (
    lineup.opponentRosterSelectedIds || []
  ).map(String);

  const opponentSelectedIds = opponentIds
    .map((id) => {
      const player = rosterPlayers.find(
        (item) => String(item._id) === id
      );

      if (!player) return null;

      return {
        _id: String(player._id),
        name: player.name,
        jersey: player.jersey || "",
        role: player.role || "Player",
        photo: player.photo || "",
      };
    })
    .filter(Boolean);

  const findOpponentPlayer = (id) => {
    if (!id) return null;

    const player = rosterPlayers.find(
      (item) => String(item._id) === String(id)
    );

    if (!player) return null;

    return {
      _id: String(player._id),
      name: player.name,
      jersey: player.jersey || "",
      role: player.role || "Player",
    };
  };

  const data = lineup.toObject
    ? lineup.toObject()
    : lineup;

  return {
    ...data,

    // Frontend compatibility
    opponentSelectedIds,

    opponentCaptain: findOpponentPlayer(
      data.opponentRosterCaptainId
    ),

    opponentViceCaptain: findOpponentPlayer(
      data.opponentRosterViceCaptainId
    ),

    opponentWicketkeeper: findOpponentPlayer(
      data.opponentRosterWicketkeeperId
    ),
  };
};

// GET: सभी Playing XI
export const getAllPlayingXIs = async (req, res) => {
  try {
    const lineups = await populateHomeLineup(
      PlayingXI.find()
    );

    const data = await Promise.all(
      lineups.map(formatLineup)
    );

    return res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Get All Playing XI Error:", error);

    return res.status(500).json({
      success: false,
      message: "Playing XI load नहीं हो पाई।",
      error: error.message,
    });
  }
};

// GET: किसी एक मैच की Playing XI
export const getPlayingXIByMatch = async (req, res) => {
  try {
    const { matchId } = req.params;

    if (!matchId) {
      return res.status(400).json({
        success: false,
        message: "Match ID जरूरी है।",
      });
    }

    const lineup = await populateHomeLineup(
      PlayingXI.findOne({ matchId: String(matchId) })
    );

    if (!lineup) {
      return res.status(404).json({
        success: false,
        message: "इस मैच की Playing XI अभी सेव नहीं है।",
      });
    }

    const data = await formatLineup(lineup);

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Get Playing XI Error:", error);

    return res.status(500).json({
      success: false,
      message: "Playing XI load नहीं हो पाई।",
      error: error.message,
    });
  }
};

const validateCommonXI = ({
  selectedIds,
  captain,
  viceCaptain,
  wicketkeeper,
}) => {
  if (!Array.isArray(selectedIds) || selectedIds.length !== 11) {
    return "Playing XI में बिल्कुल 11 खिलाड़ी होने चाहिए।";
  }

  const ids = selectedIds.map(String);

  if (new Set(ids).size !== 11) {
    return "एक खिलाड़ी को दो बार select नहीं कर सकते।";
  }

  if (!captain || !viceCaptain || !wicketkeeper) {
    return "Captain, Vice-Captain और Wicketkeeper चुनना जरूरी है।";
  }

  if (String(captain) === String(viceCaptain)) {
    return "Captain और Vice-Captain अलग-अलग होने चाहिए।";
  }

  if (
    !ids.includes(String(captain)) ||
    !ids.includes(String(viceCaptain)) ||
    !ids.includes(String(wicketkeeper))
  ) {
    return "Captain, Vice-Captain और Wicketkeeper चुने गए 11 खिलाड़ियों में से होने चाहिए।";
  }

  return null;
};

// POST: Home या Opponent XI सेव करें
export const savePlayingXI = async (req, res) => {
  try {
    const {
      matchId,
      team = "fearless",
      selectedIds,
      captain,
      viceCaptain,
      wicketkeeper,
    } = req.body;

    if (!matchId) {
      return res.status(400).json({
        success: false,
        message: "Match ID जरूरी है।",
      });
    }

    if (!["fearless", "opponent"].includes(team)) {
      return res.status(400).json({
        success: false,
        message: "Invalid team selection.",
      });
    }

    const validationError = validateCommonXI({
      selectedIds,
      captain,
      viceCaptain,
      wicketkeeper,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    let updateFields = {};

    if (team === "fearless") {
      const invalidIds = selectedIds.some(
        (id) => !mongoose.Types.ObjectId.isValid(id)
      );

      if (invalidIds) {
        return res.status(400).json({
          success: false,
          message: "Fearless team में invalid player ID मिली।",
        });
      }

      const players = await Player.find({
        _id: { $in: selectedIds },
      }).select("_id");

      if (players.length !== 11) {
        return res.status(400).json({
          success: false,
          message: "कुछ club players उपलब्ध नहीं हैं।",
        });
      }

      updateFields = {
        selectedIds,
        captain,
        viceCaptain,
        wicketkeeper,
      };
    }

    if (team === "opponent") {
      const roster = await OpponentRoster.findOne({
        matchId: String(matchId),
      });

      if (!roster) {
        return res.status(404).json({
          success: false,
          message: "इस मैच की approved opponent roster नहीं मिली।",
        });
      }

      const rosterPlayers = roster.playerEntries || [];

      const validRosterIds = new Set(
        rosterPlayers.map((player) => String(player._id))
      );

      const invalidIds = selectedIds.some(
        (id) => !validRosterIds.has(String(id))
      );

      if (invalidIds) {
        return res.status(400).json({
          success: false,
          message: "Opponent XI में कुछ खिलाड़ी approved roster में नहीं हैं।",
        });
      }

      updateFields = {
        opponentRosterSelectedIds: selectedIds.map(String),
        opponentRosterCaptainId: String(captain),
        opponentRosterViceCaptainId: String(viceCaptain),
        opponentRosterWicketkeeperId: String(wicketkeeper),
      };
    }

    const lineup = await PlayingXI.findOneAndUpdate(
      { matchId: String(matchId) },
      {
        $set: {
          ...updateFields,
          savedAt: new Date(),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    const populated = await populateHomeLineup(
      PlayingXI.findById(lineup._id)
    );

    const data = await formatLineup(populated);

    return res.json({
      success: true,
      message:
        team === "fearless"
          ? "Fearless Fighters XI सेव हो गई!"
          : "Opponent Team की Playing XI सेव हो गई!",
      data,
    });
  } catch (error) {
    console.error("Save Playing XI Error:", error);

    return res.status(500).json({
      success: false,
      message: "Playing XI सेव नहीं हो पाई।",
      error: error.message,
    });
  }
};

// DELETE: दोनों टीमों की Playing XI हटाएँ
export const deletePlayingXI = async (req, res) => {
  try {
    const { matchId } = req.params;

    const deleted = await PlayingXI.findOneAndDelete({
      matchId: String(matchId),
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "इस मैच की Saved Playing XI नहीं मिली।",
      });
    }

    return res.json({
      success: true,
      message: "दोनों टीमों की Playing XI हटा दी गई है।",
    });
  } catch (error) {
    console.error("Delete Playing XI Error:", error);

    return res.status(500).json({
      success: false,
      message: "Playing XI delete नहीं हो पाई।",
      error: error.message,
    });
  }
};