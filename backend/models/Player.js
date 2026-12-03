
import mongoose from "mongoose";

const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    jersey: {
      type: Number,
      required: true,
      unique: true,
    },

    role: {
      type: String,
      required: true,
      enum: ["Batsman", "Bowler", "All Rounder", "Wicketkeeper"],
    },

    position: {
      type: String,
      default: "",
    },

    battingStyle: {
      type: String,
      default: "",
    },

    bowlingStyle: {
      type: String,
      default: "",
    },

    photo: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Player = mongoose.model("Player", playerSchema);

export default Player;
