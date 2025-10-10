import { Router } from 'express';
import {
  getPlayers,
  getPlayerById,
  getPlayerDescription,
  updatePlayer
} from '../controllers/playerController.js';

const router = Router();

// GET /api/players - Get all players
router.get('/', getPlayers);

// GET /api/players/:id - Get single player
router.get('/:id', getPlayerById);

// GET /api/players/:id/description - Get or generate player description
router.get('/:id/description', getPlayerDescription);

// PATCH /api/players/:id - Update player
router.patch('/:id', updatePlayer);

export default router;
