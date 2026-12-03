
import mongoose from "mongoose";
import LiveScore from "../models/LiveScore.js";
import Match from "../models/Match.js";

const getOvers = (balls) =>
  `${Math.floor(balls / 6)}.${balls % 6}`;

const getCurrentInnings = (liveScore) => {
  return liveScore.innings[liveScore.currentInnings - 1];
};

const getBatsman = (innings, name) => {
  return innings.batsmen.find((batter) => batter.name === name);
};

const getBowler = (innings, name) => {
  return innings.bowlers.find((bowler) => bowler.name === name);
};

// GET: Get live score by match ID
export const getLiveScore = async (req, res) => {
  try {
    const { matchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID",
      });
    }

    const liveScore = await LiveScore.findOne({ matchId });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found for this match",
      });
    }

    return res.status(200).json({
      success: true,
      data: liveScore,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch live score",
      error: error.message,
    });
  }
};

// POST: Start a new live scoring match
export const startLiveScore = async (req, res) => {
  try {
    const {
      matchId,
      battingTeam = "Fearless Fighters XI",
      bowlingTeam,
      striker,
      nonStriker,
      bowler,
    } = req.body;

    if (!matchId || !bowlingTeam || !striker || !nonStriker || !bowler) {
      return res.status(400).json({
        success: false,
        message: "Match, teams, striker, non-striker and bowler are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID",
      });
    }

    if (
      ![battingTeam, bowlingTeam, striker, nonStriker, bowler]
        .every((value) => typeof value === "string" && value.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "All names must be valid text",
      });
    }

    if (battingTeam.trim() === bowlingTeam.trim()) {
      return res.status(400).json({
        success: false,
        message: "Batting and bowling teams cannot be the same",
      });
    }

    if (striker.trim() === nonStriker.trim()) {
      return res.status(400).json({
        success: false,
        message: "Striker and non-striker must be different",
      });
    }

    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    const existingScore = await LiveScore.findOne({ matchId });

    if (existingScore) {
      return res.status(409).json({
        success: false,
        message: "Live scoring already exists for this match",
        data: existingScore,
      });
    }

    const firstInnings = {
      inningsNumber: 1,
      battingTeam: battingTeam.trim(),
      bowlingTeam: bowlingTeam.trim(),
      score: 0,
      wickets: 0,
      legalBalls: 0,
      striker: striker.trim(),
      nonStriker: nonStriker.trim(),
      currentBowler: bowler.trim(),
      batsmen: [
        { name: striker.trim() },
        { name: nonStriker.trim() },
      ],
      bowlers: [{ name: bowler.trim() }],
      balls: [],
      currentOver: [],
      commentary: ["First innings started."],
      isCompleted: false,
    };

    const liveScore = await LiveScore.create({
      matchId,
      team: battingTeam.trim(),
      opponent: bowlingTeam.trim(),
      format: match.format || "T20",
      status: "Live",
      currentInnings: 1,
      innings: [firstInnings],
      startedAt: new Date(),
    });

    await Match.findByIdAndUpdate(matchId, { status: "Live" });

    return res.status(201).json({
      success: true,
      message: "Live scoring started successfully",
      data: liveScore,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to start live scoring",
      error: error.message,
    });
  }
};

// POST: Add one delivery
export const addDelivery = async (req, res) => {
  try {
    const { type = "run", runs = 0, incomingBatter, dismissedBatter, dismissalType } =
      req.body;

    const { matchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID",
      });
    }

    const allowedTypes = [
      "run",
      "wide",
      "noball",
      "bye",
      "legbye",
      "wicket",
    ];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery type",
      });
    }

    if (!Number.isInteger(runs) || runs < 0 || runs > 6) {
      return res.status(400).json({
        success: false,
        message: "Runs must be a whole number between 0 and 6",
      });
    }

    if (type === "wicket" && (!incomingBatter || !dismissedBatter)) {
      return res.status(400).json({
        success: false,
        message: "Dismissed batter and incoming batter are required",
      });
    }

    const liveScore = await LiveScore.findOne({ matchId });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live scoring has not been started",
      });
    }

    if (liveScore.status !== "Live") {
      return res.status(400).json({
        success: false,
        message: "Scoring is not currently active",
      });
    }

    const innings = getCurrentInnings(liveScore);

    if (!innings || innings.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "This innings has been completed",
      });
    }

    if (innings.wickets >= 10) {
      return res.status(400).json({
        success: false,
        message: "All wickets have fallen",
      });
    }

    const striker = innings.striker;
    const nonStriker = innings.nonStriker;
    const currentBowler = innings.currentBowler;

    let batterRuns = 0;
    let extraRuns = 0;
    let totalRuns = 0;
    let isLegal = true;
    let label = String(runs);
    let description = "";

    if (type === "run") {
      batterRuns = runs;
      totalRuns = runs;
      description = runs === 0 ? "Dot ball" : `${runs} run(s)`;
    }

    if (type === "wide") {
      isLegal = false;
      extraRuns = runs + 1;
      totalRuns = extraRuns;
      label = `Wd${runs ? `+${runs}` : ""}`;
      description = `Wide ball, ${totalRuns} extra run(s)`;
    }

    if (type === "noball") {
      isLegal = false;
      batterRuns = runs;
      extraRuns = 1;
      totalRuns = batterRuns + extraRuns;
      label = `Nb${runs ? `+${runs}` : ""}`;
      description = `No ball, ${totalRuns} run(s)`;
    }

    if (type === "bye" || type === "legbye") {
      extraRuns = runs;
      totalRuns = runs;
      label = type === "bye" ? `B${runs}` : `Lb${runs}`;
      description = type === "bye" ? `${runs} bye(s)` : `${runs} leg bye(s)`;
    }

    let wicket = false;

    if (type === "wicket") {
      wicket = true;
      isLegal = true;
      label = "W";
      description = `WICKET! ${dismissedBatter} dismissed`;

      if (innings.wickets >= 9) {
        innings.wickets += 1;
        innings.isCompleted = true;
        innings.commentary.unshift(description);
      } else {
        if (![striker, nonStriker].includes(dismissedBatter)) {
          return res.status(400).json({
            success: false,
            message: "Dismissed batter must be at the crease",
          });
        }

        if (
          !incomingBatter.trim() ||
          incomingBatter.trim() === striker ||
          incomingBatter.trim() === nonStriker
        ) {
          return res.status(400).json({
            success: false,
            message: "Enter a valid new batter",
          });
        }

        innings.wickets += 1;

        const outgoing = getBatsman(innings, dismissedBatter);
        if (outgoing) {
          outgoing.isOut = true;
          outgoing.dismissal = dismissalType || "Out";
        }

        if (!getBatsman(innings, incomingBatter.trim())) {
          innings.batsmen.push({ name: incomingBatter.trim() });
        }

        if (dismissedBatter === striker) {
          innings.striker = incomingBatter.trim();
        } else {
          innings.nonStriker = incomingBatter.trim();
        }

        description += ` — Incoming: ${incomingBatter.trim()}`;
      }
    }

    const batter = getBatsman(innings, striker);
    const bowler = getBowler(innings, currentBowler);

    if (batter && type !== "bye" && type !== "legbye" && type !== "wide" && type !== "wicket") {
      batter.runs += batterRuns;
      if (isLegal) batter.balls += 1;
      if (batterRuns === 4) batter.fours += 1;
      if (batterRuns === 6) batter.sixes += 1;
    }

    if (bowler) {
      if (isLegal) bowler.legalBalls += 1;

      if (type === "wide" || type === "noball") {
        bowler.runsConceded += totalRuns;
      } else if (type !== "bye" && type !== "legbye" && type !== "wicket") {
        bowler.runsConceded += batterRuns;
      }

      if (type === "wide") bowler.wides += 1;
      if (type === "noball") bowler.noBalls += 1;

      if (wicket && dismissalType !== "Run Out") {
        bowler.wickets += 1;
      }
    }

    innings.score += totalRuns;

    if (isLegal) {
      innings.legalBalls += 1;
    }

    const overNumber = Math.floor((innings.legalBalls - (isLegal ? 1 : 0)) / 6);
    const ballNumber = isLegal
      ? ((innings.legalBalls - 1) % 6) + 1
      : (innings.legalBalls % 6) + 1;

    innings.balls.push({
      over: overNumber,
      ball: ballNumber,
      label,
      type,
      batterRuns,
      extraRuns,
      totalRuns,
      isLegal,
      isWicket: wicket,
      dismissedBatter: wicket ? dismissedBatter : "",
      dismissalType: wicket ? dismissalType || "Out" : "",
      striker,
      nonStriker,
      bowler: currentBowler,
      description,
    });

    innings.currentOver.push(label);

    // Change strike for odd runs, including byes and leg-byes.
    if (totalRuns % 2 === 1) {
      [innings.striker, innings.nonStriker] = [
        innings.nonStriker,
        innings.striker,
      ];
    }

    // Change strike at the end of a completed over.
    if (isLegal && innings.legalBalls % 6 === 0) {
      [innings.striker, innings.nonStriker] = [
        innings.nonStriker,
        innings.striker,
      ];
      innings.currentOver = [];
      description += " • Over completed";
    }

    innings.commentary.unshift(
      `${getOvers(innings.legalBalls)} overs — ${description}`
    );

    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: "Delivery added successfully",
      data: liveScore,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add delivery",
      error: error.message,
    });
  }
};

// PATCH: Pause or resume scoring
export const updateScoringStatus = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { status } = req.body;

    if (!["Live", "Paused"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Live or Paused",
      });
    }

    const liveScore = await LiveScore.findOne({ matchId });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    if (liveScore.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Completed match cannot be resumed",
      });
    }

    liveScore.status = status;
    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: `Scoring ${status.toLowerCase()} successfully`,
      data: liveScore,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update scoring status",
      error: error.message,
    });
  }
};

// PATCH: Finish current innings
export const finishInnings = async (req, res) => {
  try {
    const { matchId } = req.params;

    const liveScore = await LiveScore.findOne({ matchId });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    const innings = getCurrentInnings(liveScore);

    if (!innings || innings.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "Innings is already completed",
      });
    }

    innings.isCompleted = true;
    innings.commentary.unshift("Innings completed.");

    liveScore.status = "Paused";

    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: "Innings completed successfully",
      data: liveScore,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to finish innings",
      error: error.message,
    });
  }
};

// POST: Start the next innings
export const startNextInnings = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { striker, nonStriker, bowler } = req.body;

    if (!striker || !nonStriker || !bowler) {
      return res.status(400).json({
        success: false,
        message: "Striker, non-striker and bowler are required",
      });
    }

    if (
      striker.trim() === nonStriker.trim() ||
      ![striker, nonStriker, bowler].every(
        (value) => typeof value === "string" && value.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter valid and different player names",
      });
    }

    const liveScore = await LiveScore.findOne({ matchId });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    const previousInnings = getCurrentInnings(liveScore);

    if (!previousInnings?.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "Finish the current innings first",
      });
    }

    if (liveScore.innings.length >= 2) {
      return res.status(400).json({
        success: false,
        message: "Both innings have already been started",
      });
    }

    const nextInnings = {
      inningsNumber: 2,
      battingTeam: previousInnings.bowlingTeam,
      bowlingTeam: previousInnings.battingTeam,
      striker: striker.trim(),
      nonStriker: nonStriker.trim(),
      currentBowler: bowler.trim(),
      batsmen: [
        { name: striker.trim() },
        { name: nonStriker.trim() },
      ],
      bowlers: [{ name: bowler.trim() }],
      commentary: ["Second innings started."],
    };

    liveScore.innings.push(nextInnings);
    liveScore.currentInnings = 2;
    liveScore.status = "Live";

    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: "Second innings started successfully",
      data: liveScore,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to start next innings",
      error: error.message,
    });
  }
};

// PATCH: Complete the match
export const completeLiveMatch = async (req, res) => {
  try {
    const { matchId } = req.params;

    const liveScore = await LiveScore.findOne({ matchId });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    const innings = getCurrentInnings(liveScore);

    if (innings && !innings.isCompleted) {
      innings.isCompleted = true;
    }

    liveScore.status = "Completed";
    liveScore.completedAt = new Date();

    await liveScore.save();

    await Match.findByIdAndUpdate(matchId, {
      status: "Completed",
    });

    return res.status(200).json({
      success: true,
      message: "Match completed successfully",
      data: liveScore,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to complete match",
      error: error.message,
    });
  }
};
