
import mongoose from "mongoose";

// ==========================================
// BATSMAN SCHEMA
// ==========================================

const batsmanSchema = new mongoose.Schema(
  {
    playerId: { type: String, default: "" },
    name: { type: String, required: true, trim: true },
    jersey: { type: String, default: "" },

    runs: { type: Number, default: 0, min: 0 },
    balls: { type: Number, default: 0, min: 0 },
    fours: { type: Number, default: 0, min: 0 },
    sixes: { type: Number, default: 0, min: 0 },

    isOut: { type: Boolean, default: false },
    dismissal: { type: String, default: "" },
  },
  { _id: false }
);

// ==========================================
// BOWLER SCHEMA
// ==========================================

const bowlerSchema = new mongoose.Schema(
  {
    playerId: { type: String, default: "" },
    name: { type: String, required: true, trim: true },
    jersey: { type: String, default: "" },

    legalBalls: { type: Number, default: 0, min: 0 },
    runsConceded: { type: Number, default: 0, min: 0 },
    wickets: { type: Number, default: 0, min: 0 },

    // Wide aur No Ball ki counting alag rahegi.
    wides: { type: Number, default: 0, min: 0 },
    noBalls: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

// ==========================================
// EXTRAS SCHEMA
// ==========================================

const extrasSchema = new mongoose.Schema(
  {
    // Custom scoring: sabhi extras ke runs zero rahenge.
    // Ye fields future mein bhi zero value store kar sakti hain.

    wides: { type: Number, default: 0, min: 0 },
    noBalls: { type: Number, default: 0, min: 0 },
    byes: { type: Number, default: 0, min: 0 },
    legByes: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

// ==========================================
// BALL / DELIVERY SCHEMA
// ==========================================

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

    // Custom extras ke liye ye values zero save hongi.
    batterRuns: { type: Number, default: 0 },
    extraRuns: { type: Number, default: 0 },
    totalRuns: { type: Number, default: 0 },

    isLegal: { type: Boolean, default: true },
    isWicket: { type: Boolean, default: false },

    dismissedBatter: { type: String, default: "" },
    incomingBatter: { type: String, default: "" },
    dismissalType: { type: String, default: "" },

    striker: { type: String, default: "" },
    nonStriker: { type: String, default: "" },
    bowler: { type: String, default: "" },

    description: { type: String, default: "" },

    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// ==========================================
// FALL OF WICKET SCHEMA
// ==========================================

const fallOfWicketSchema = new mongoose.Schema(
  {
    wicketNumber: { type: Number, required: true },
    score: { type: Number, required: true },
    over: { type: String, default: "" },
    batter: { type: String, default: "" },
    dismissalType: { type: String, default: "" },
  },
  { _id: false }
);

// ==========================================
// HISTORY SCHEMA
// Undo ke liye har delivery se pehle snapshot
// ==========================================

const historySchema = new mongoose.Schema(
  {
    score: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    legalBalls: { type: Number, default: 0 },

    striker: { type: String, default: "" },
    nonStriker: { type: String, default: "" },
    currentBowler: { type: String, default: "" },
    previousBowler: { type: String, default: "" },

    batsmen: {
      type: [batsmanSchema],
      default: [],
    },

    bowlers: {
      type: [bowlerSchema],
      default: [],
    },

    extras: {
      type: extrasSchema,
      default: () => ({}),
    },

    balls: {
      type: [ballSchema],
      default: [],
    },

    currentOver: {
      type: [String],
      default: [],
    },

    commentary: {
      type: [String],
      default: [],
    },

    fallOfWickets: {
      type: [fallOfWicketSchema],
      default: [],
    },

    isCompleted: { type: Boolean, default: false },

    savedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// ==========================================
// INNINGS SCHEMA
// ==========================================

const inningsSchema = new mongoose.Schema(
  {
    inningsNumber: { type: Number, required: true },

    battingTeam: { type: String, required: true },
    bowlingTeam: { type: String, required: true },

    battingXI: {
      type: [String],
      default: [],
    },

    bowlingXI: {
      type: [String],
      default: [],
    },

    score: { type: Number, default: 0, min: 0 },

    wickets: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },

    legalBalls: { type: Number, default: 0, min: 0 },

    striker: { type: String, default: "" },
    nonStriker: { type: String, default: "" },

    currentBowler: { type: String, default: "" },
    previousBowler: { type: String, default: "" },

    batsmen: {
      type: [batsmanSchema],
      default: [],
    },

    bowlers: {
      type: [bowlerSchema],
      default: [],
    },

    extras: {
      type: extrasSchema,
      default: () => ({}),
    },

    balls: {
      type: [ballSchema],
      default: [],
    },

    currentOver: {
      type: [String],
      default: [],
    },

    commentary: {
      type: [String],
      default: [],
    },

    fallOfWickets: {
      type: [fallOfWicketSchema],
      default: [],
    },

    history: {
      type: [historySchema],
      default: [],
    },

    isCompleted: { type: Boolean, default: false },
  },
  { _id: false }
);

// ==========================================
// LIVE SCORE MAIN SCHEMA
// ==========================================

const liveScoreSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
      unique: true,
    },

    team: {
      type: String,
      required: true,
    },

    opponent: {
      type: String,
      required: true,
    },

    format: {
      type: String,
      enum: ["T6", "T8", "T10", "T12", "T20", "ODI", "Test"],
      default: "T20",
    },

    status: {
      type: String,
      enum: [
        "Not Started",
        "Live",
        "Paused",
        "Completed",
      ],
      default: "Not Started",
    },

    currentInnings: {
      type: Number,
      default: 1,
    },

    innings: {
      type: [inningsSchema],
      default: [],
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ==========================================
// MODEL EXPORT
// ==========================================

const LiveScore = mongoose.model(
  "LiveScore",
  liveScoreSchema
);

export default LiveScore;
