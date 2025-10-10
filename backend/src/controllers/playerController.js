import Player from '../models/Player.js';
import { generatePlayerDescription } from '../services/llmService.js';

/**
 * GET /api/players
 * Fetch all players from MongoDB
 */
export async function getPlayers(req, res, next) {
  try {
    const { sortBy = 'hits', order = 'desc' } = req.query;

    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const players = await Player.find().sort(sortOptions);

    res.json(players);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/players/:id
 * Get a single player by ID
 */
export async function getPlayerById(req, res, next) {
  try {
    const player = await Player.findById(req.params.id);

    if (!player) {
      return res.status(404).json({
        error: 'Player not found',
        details: `No player found with id ${req.params.id}`
      });
    }

    res.json(player);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/players/:id/description
 * Get or generate LLM description for a player
 */
export async function getPlayerDescription(req, res, next) {
  try {
    const player = await Player.findById(req.params.id);

    if (!player) {
      return res.status(404).json({
        error: 'Player not found'
      });
    }

    // Return cached description if available
    if (player.llmDescription) {
      return res.json({
        description: player.llmDescription,
        cached: true,
        generatedAt: player.llmGeneratedAt
      });
    }

    // Generate new description
    try {
      const description = await generatePlayerDescription(player);

      // Save to database
      player.llmDescription = description;
      player.llmGeneratedAt = new Date();
      await player.save();

      res.json({
        description,
        cached: false,
        generatedAt: player.llmGeneratedAt
      });
    } catch (llmError) {
      return res.status(503).json({
        error: 'Failed to generate description',
        details: llmError.message
      });
    }
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/players/:id
 * Update player statistics
 */
export async function updatePlayer(req, res, next) {
  try {
    const { name, hits, homeRuns, battingAverage, atBats, runs, rbi } = req.body;

    // Validation
    if (hits !== undefined && hits < 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: 'hits must be non-negative'
      });
    }

    if (homeRuns !== undefined && homeRuns < 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: 'homeRuns must be non-negative'
      });
    }

    if (battingAverage !== undefined && (battingAverage < 0 || battingAverage > 1)) {
      return res.status(400).json({
        error: 'Validation failed',
        details: 'battingAverage must be between 0.0 and 1.0'
      });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (hits !== undefined) updateData.hits = hits;
    if (homeRuns !== undefined) updateData.homeRuns = homeRuns;
    if (battingAverage !== undefined) updateData.battingAverage = battingAverage;
    if (atBats !== undefined) updateData.atBats = atBats;
    if (runs !== undefined) updateData.runs = runs;
    if (rbi !== undefined) updateData.rbi = rbi;

    const player = await Player.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!player) {
      return res.status(404).json({
        error: 'Player not found'
      });
    }

    res.json(player);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.message
      });
    }
    next(error);
  }
}
