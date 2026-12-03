import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    opponent: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: String,
      required: true,
    },

    time: {
      type: String,
      default: "",
    },

    venue: {
      type: String,
      default: "",
      trim: true,
    },

    format: {
      type: String,
      enum: ["T10", "T20", "ODI", "Test"],
      default: "T20",
    },

    status: {
      type: String,
      enum: ["Upcoming", "Live", "Completed"],
      default: "Upcoming",
    },

    scorer: {
      type: String,
      default: "",
    },
    battingXI: {
      type: [String],
      default: [],
    },

    bowlingXI: {
      type: [String],
      default: [],
    },

    playingXI: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const Match = mongoose.model("Match", matchSchema);

export default Match;
