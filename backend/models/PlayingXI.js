
import mongoose from "mongoose";

const playingXISchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    selectedIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Player",
        required: true,
      },
    ],

    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      required: true,
    },

    viceCaptain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      required: true,
    },

    wicketkeeper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      required: true,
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
