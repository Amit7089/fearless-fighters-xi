
import mongoose from "mongoose";

const opponentRosterSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
      unique: true,
    },

    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OpponentTeamSubmission",
      required: true,
    },

    teamName: {
      type: String,
      trim: true,
      required: true,
    },

    captain: {
      type: String,
      trim: true,
      default: "",
    },

    viceCaptain: {
      type: String,
      trim: true,
      default: "",
    },

    wicketkeeper: {
      type: String,
      trim: true,
      default: "",
    },

    // Original player names
    players: {
      type: [String],
      default: [],
    },

    // Stable IDs for LiveScore player selection
    playerEntries: [
      {
        name: {
          type: String,
          required: true,
          trim: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "OpponentRoster",
  opponentRosterSchema
);
