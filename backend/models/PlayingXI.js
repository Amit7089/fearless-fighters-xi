import mongoose from "mongoose";

const playingXISchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // Fearless Fighters XI - Player collection references
    selectedIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player",
      },
    ],

    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
    },

    viceCaptain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
    },

    wicketkeeper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
    },

    // Opponent XI - OpponentRoster subdocument IDs
    opponentRosterSelectedIds: {
      type: [String],
      default: [],
    },

    opponentRosterCaptainId: {
      type: String,
      default: "",
    },

    opponentRosterViceCaptainId: {
      type: String,
      default: "",
    },

    opponentRosterWicketkeeperId: {
      type: String,
      default: "",
    },

    // Legacy fields - पुराने Player references सुरक्षित रहेंगे
    opponentSelectedIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player",
      },
    ],

    opponentCaptain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
    },

    opponentViceCaptain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
    },

    opponentWicketkeeper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
    },

    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const PlayingXI = mongoose.model("PlayingXI", playingXISchema);

export default PlayingXI;