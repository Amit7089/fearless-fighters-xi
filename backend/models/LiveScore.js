
import mongoose from "mongoose";

const batsmanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    runs: { type: Number, default: 0, min: 0 },
    balls: { type: Number, default: 0, min: 0 },
    fours: { type: Number, default: 0, min: 0 },
    sixes: { type: Number, default: 0, min: 0 },
    isOut: { type: Boolean, default: false },
    dismissal: { type: String, default: "" },
  },
  { _id: false }
);

const bowlerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    legalBalls: { type: Number, default: 0, min: 0 },
    runsConceded: { type: Number, default: 0, min: 0 },
    wickets: { type: Number, default: 0, min: 0 },
    wides: { type: Number, default: 0, min: 0 },
    noBalls: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const ballSchema = new mongoose.Schema(
  {
    over: { type: Number, required: true },
    ball: { type: Number, required: true },
    label: { type: String, default: "0" },
    type: {
      type: String,
      enum: [
        "run",
        "wide",
        "noball",
        "bye",
        "legbye",
        "wicket",
      ],
      default: "run",
    },
    batterRuns: { type: Number, default: 0 },
    extraRuns: { type: Number, default: 0 },
    totalRuns: { type: Number, default: 0 },
    isLegal: { type: Boolean, default: true },
    isWicket: { type: Boolean, default: false },
    dismissedBatter: { type: String, default: "" },
    dismissalType: { type: String, default: "" },
    striker: { type: String, default: "" },
    nonStriker: { type: String, default: "" },
    bowler: { type: String, default: "" },
    description: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const inningsSchema = new mongoose.Schema(
  {
    inningsNumber: { type: Number, required: true },
    battingTeam: { type: String, required: true },
    bowlingTeam: { type: String, required: true },

    score: { type: Number, default: 0, min: 0 },
    wickets: { type: Number, default: 0, min: 0, max: 10 },
    legalBalls: { type: Number, default: 0, min: 0 },

    striker: { type: String, default: "" },
    nonStriker: { type: String, default: "" },
    currentBowler: { type: String, default: "" },

    batsmen: { type: [batsmanSchema], default: [] },
    bowlers: { type: [bowlerSchema], default: [] },
    balls: { type: [ballSchema], default: [] },
    currentOver: { type: [String], default: [] },
    commentary: { type: [String], default: [] },

    isCompleted: { type: Boolean, default: false },
  },
  { _id: false }
);

const liveScoreSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
      unique: true,
    },

    team: { type: String, required: true },
    opponent: { type: String, required: true },
    format: {
      type: String,
      enum: ["T10", "T20", "ODI", "Test"],
      default: "T20",
    },

    status: {
      type: String,
      enum: ["Not Started", "Live", "Paused", "Completed"],
      default: "Not Started",
    },

    currentInnings: { type: Number, default: 1 },
    innings: { type: [inningsSchema], default: [] },

    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const LiveScore = mongoose.model("LiveScore", liveScoreSchema);

export default LiveScore;
