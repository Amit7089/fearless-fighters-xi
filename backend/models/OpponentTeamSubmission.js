import mongoose from "mongoose";

const opponentTeamSubmissionSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    teamName: {
      type: String,
      trim: true,
      default: "",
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
    contactNumber: {
      type: String,
      trim: true,
      default: "",
    },
    players: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    submittedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model(
  "OpponentTeamSubmission",
  opponentTeamSubmissionSchema
);