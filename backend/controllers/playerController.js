
import mongoose from "mongoose";
import Player from "../models/Player.js";

// GET ALL PLAYERS
export const getPlayers = async (req, res) => {
  try {
    const players = await Player.find().sort({ jersey: 1 });

    res.status(200).json({
      success: true,
      count: players.length,
      players,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE PLAYER
export const getPlayerById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid player ID",
      });
    }

    const player = await Player.findById(req.params.id);

    if (!player) {
      return res.status(404).json({
        success: false,
        message: "Player not found",
      });
    }

    res.status(200).json({
      success: true,
      player,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE PLAYER
export const createPlayer = async (req, res) => {
  try {
    const {
      name,
      jersey,
      role,
      position,
      battingStyle,
      bowlingStyle,
      photo,
    } = req.body;

    if (!name || jersey === undefined || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, jersey number and role are required",
      });
    }

    const player = await Player.create({
      name,
      jersey,
      role,
      position,
      battingStyle,
      bowlingStyle,
      photo,
    });

    res.status(201).json({
      success: true,
      message: "Player added successfully",
      player,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This jersey number already exists",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PLAYER
export const updatePlayer = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid player ID",
      });
    }

    const allowedFields = [
      "name",
      "jersey",
      "role",
      "position",
      "battingStyle",
      "bowlingStyle",
      "photo",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const player = await Player.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!player) {
      return res.status(404).json({
        success: false,
        message: "Player not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Player updated successfully",
      player,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This jersey number already exists",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PLAYER
export const deletePlayer = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid player ID",
      });
    }

    const player = await Player.findByIdAndDelete(req.params.id);

    if (!player) {
      return res.status(404).json({
        success: false,
        message: "Player not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Player deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
