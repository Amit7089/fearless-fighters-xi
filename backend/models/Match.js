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
      enum: ["T6", "T8", "T10", "T12", "T20", "ODI", "Test"],
      default: "T8",
    },

    status: {
      type: String,
      enum: ["Upcoming", "Live", "Completed"],
      default: "Upcoming",
    },
    isPublicLiveScore: {
  type: Boolean,
  default: false,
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
