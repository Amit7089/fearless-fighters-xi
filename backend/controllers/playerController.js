
import mongoose from "mongoose";
import Player from "../models/Player.js";
import LiveScore from "../models/LiveScore.js";

// ==========================================
// GET ALL PLAYERS
// ==========================================

export const getPlayers = async (req, res) => {
  try {
    const players = await Player.find().sort({ jersey: 1 });

    return res.status(200).json({
      success: true,
      count: players.length,
      players,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET SINGLE PLAYER
// ==========================================

export const getPlayerById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid player ID",
      });
    }

    const player = await Player.findById(req.params.id);

    if (!player) {
      return res.status(404).json({
        success: false,
        message: "Player not found",
      });
    }

    return res.status(200).json({
      success: true,
      player,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// CREATE PLAYER
// ==========================================

export const createPlayer = async (req, res) => {
  try {
    const {
      name,
      jersey,
      role,
      position,
      battingStyle,
      bowlingStyle,
      photo,
    } = req.body;

    if (!name || jersey === undefined || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, jersey number and role are required",
      });
    }

    const player = await Player.create({
      name,
      jersey,
      role,
      position,
      battingStyle,
      bowlingStyle,
      photo,
    });

    return res.status(201).json({
      success: true,
      message: "Player added successfully",
      player,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This jersey number already exists",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// UPDATE PLAYER
// ==========================================

export const updatePlayer = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid player ID",
      });
    }

    const allowedFields = [
      "name",
      "jersey",
      "role",
      "position",
      "battingStyle",
      "bowlingStyle",
      "photo",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const player = await Player.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!player) {
      return res.status(404).json({
        success: false,
        message: "Player not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Player updated successfully",
      player,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This jersey number already exists",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// DELETE PLAYER
// ==========================================

export const deletePlayer = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid player ID",
      });
    }

    const player = await Player.findByIdAndDelete(req.params.id);

    if (!player) {
      return res.status(404).json({
        success: false,
        message: "Player not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Player deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET PLAYER CAREER STATISTICS + MILESTONES
// ==========================================


export const getPlayerCareer = async (req, res) => {
  try {
    const { id } = req.params;

    // VALIDATE PLAYER ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid player ID",
      });
    }

    // FIND PLAYER
    const player = await Player.findById(id);

    if (!player) {
      return res.status(404).json({
        success: false,
        message: "Player not found",
      });
    }

    const playerId = String(player._id);

    // FETCH ALL LIVE SCORES
    const liveScores = await LiveScore.find({})
      .populate("matchId", "opponent date time venue format status")
      .sort({ createdAt: -1 })
      .lean();

    // ======================================
    // CAREER TOTALS
    // ======================================

    const matches = new Set();

    let battingInnings = 0;
    let bowlingInnings = 0;

    let runs = 0;
    let ballsFaced = 0;
    let fours = 0;
    let sixes = 0;
    let dismissals = 0;
    let notOuts = 0;
    let highestScore = 0;

    let wickets = 0;
    let runsConceded = 0;
    let legalBalls = 0;

    // ======================================
    // CAREER MILESTONES
    // ======================================

    let fifties = 0;
    let centuries = 0;
    let fiveWicketHauls = 0;

    const milestoneRecords = {
      fifties: [],
      centuries: [],
      fiveWicketHauls: [],
    };

    // ======================================
    // RECENT MATCHES
    // ======================================

    const recentMatches = [];

    // ======================================
    // PROCESS EACH MATCH
    // ======================================

    for (const liveScore of liveScores) {
      const inningsList = liveScore.innings || [];
      const match = liveScore.matchId;

      let playedMatch = false;

      let matchRuns = 0;
      let matchBalls = 0;
      let matchBattingInnings = 0;

      let matchBowlingRuns = 0;
      let matchBowlingWickets = 0;
      let matchBowlingBalls = 0;

      for (const innings of inningsList) {
        const battingXI = (innings.battingXI || []).map(String);
        const bowlingXI = (innings.bowlingXI || []).map(String);

        // ==================================
        // MATCH PARTICIPATION
        // ==================================

        if (
          battingXI.includes(playerId) ||
          bowlingXI.includes(playerId)
        ) {
          playedMatch = true;
        }

        // ==================================
        // BATTING RECORD
        // ==================================

        const batsman = (innings.batsmen || []).find(
          (item) => String(item.playerId) === playerId
        );

        if (batsman) {
          // batsmen array mein wahi players hain
          // jo batting ke liye crease par aaye.
          battingInnings++;
          matchBattingInnings++;
          playedMatch = true;

          const playerRuns = Number(batsman.runs || 0);
          const playerBalls = Number(batsman.balls || 0);

          const playerFours = Number(batsman.fours || 0);
          const playerSixes = Number(batsman.sixes || 0);

          runs += playerRuns;
          ballsFaced += playerBalls;

          fours += playerFours;
          sixes += playerSixes;

          highestScore = Math.max(highestScore, playerRuns);

          matchRuns += playerRuns;
          matchBalls += playerBalls;

          if (batsman.isOut === true) {
            dismissals++;
          } else {
            notOuts++;
          }

          // ==================================
          // HALF CENTURY: 50 TO 99 RUNS
          // ==================================

          const battingMilestone = {
            matchId: match?._id || liveScore._id,
            opponent: match?.opponent || liveScore.opponent || "Opponent",
            date: match?.date || liveScore.createdAt,
            innings: innings.inningsNumber,
            runs: playerRuns,
            balls: playerBalls,
            fours: playerFours,
            sixes: playerSixes,
          };

          if (playerRuns >= 50 && playerRuns < 100) {
            fifties++;

            milestoneRecords.fifties.push(battingMilestone);
          }

          // ==================================
          // CENTURY: 100 OR MORE RUNS
          // ==================================

          if (playerRuns >= 100) {
            centuries++;

            milestoneRecords.centuries.push(battingMilestone);
          }
        }

        // ==================================
        // BOWLING RECORD
        // ==================================

        const bowler = (innings.bowlers || []).find(
          (item) => String(item.playerId) === playerId
        );

        if (bowler) {
          bowlingInnings++;
          playedMatch = true;

          const bowlerWickets = Number(bowler.wickets || 0);
          const bowlerRuns = Number(bowler.runsConceded || 0);
          const bowlerBalls = Number(bowler.legalBalls || 0);

          wickets += bowlerWickets;
          runsConceded += bowlerRuns;
          legalBalls += bowlerBalls;

          matchBowlingRuns += bowlerRuns;
          matchBowlingWickets += bowlerWickets;
          matchBowlingBalls += bowlerBalls;

          // ==================================
          // FIVE WICKET HAUL
          // ==================================

          if (bowlerWickets >= 5) {
            fiveWicketHauls++;

            milestoneRecords.fiveWicketHauls.push({
              matchId: match?._id || liveScore._id,
              opponent: match?.opponent || liveScore.opponent || "Opponent",
              date: match?.date || liveScore.createdAt,
              innings: innings.inningsNumber,
              wickets: bowlerWickets,
              runsConceded: bowlerRuns,
              legalBalls: bowlerBalls,
              overs: `${Math.floor(bowlerBalls / 6)}.${bowlerBalls % 6}`,
            });
          }
        }
      }

      // ======================================
      // MATCH PARTICIPATION
      // ======================================

      if (playedMatch) {
        // Har LiveScore ek match ko represent karta hai.
        matches.add(String(liveScore.matchId?._id || liveScore.matchId));

        recentMatches.push({
          matchId: match?._id || liveScore.matchId,
          opponent: match?.opponent || liveScore.opponent || "Opponent",
          date: match?.date || liveScore.createdAt,
          format: match?.format || liveScore.format,
          status: match?.status || liveScore.status,

          runs: matchRuns,
          balls: matchBalls,

          // Is player ne is match mein kitni batting innings kheli.
          innings: matchBattingInnings,

          wickets: matchBowlingWickets,
          bowlingRuns: matchBowlingRuns,
          bowlingBalls: matchBowlingBalls,
        });
      }
    }

    // ======================================
    // CALCULATE BATTING STATS
    // ======================================

    const dismissedInnings = Math.max(
      0,
      battingInnings - notOuts
    );

    const average =
      dismissedInnings > 0
        ? Number((runs / dismissedInnings).toFixed(2))
        : null;

    const strikeRate =
      ballsFaced > 0
        ? Number(((runs / ballsFaced) * 100).toFixed(2))
        : null;

    // ======================================
    // CALCULATE BOWLING STATS
    // ======================================

    const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

    const economy =
      legalBalls > 0
        ? Number(((runsConceded * 6) / legalBalls).toFixed(2))
        : null;

    const bowlingAverage =
      wickets > 0
        ? Number((runsConceded / wickets).toFixed(2))
        : null;

    // ======================================
    // FINAL API RESPONSE
    // ======================================

    return res.status(200).json({
      success: true,
      player,

      career: {
        matches: matches.size,

        // BATTING
        batting: {
          innings: battingInnings,
          runs,
          highestScore,
          average,
          strikeRate,
          balls: ballsFaced,
          fours,
          sixes,
          notOuts,
          dismissals,
        },

        // BOWLING
        bowling: {
          innings: bowlingInnings,
          overs,
          legalBalls,
          wickets,
          runsConceded,
          economy,
          bowlingAverage,
        },

        // FIELDING
        fielding: {
          tracked: false,
          message:
            "Fielding events are not currently stored in the scoring system.",
        },

        // CAREER MILESTONES
        milestones: {
          fifties,
          centuries,
          fiveWicketHauls,
          records: milestoneRecords,
        },

        // RECENT MATCHES
        recentMatches: recentMatches.slice(0, 10),
      },
    });
  } catch (error) {
    console.error("Player Career Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to calculate player career",
      error: error.message,
    });
  }
};
