import { describe, it, expect, beforeEach } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import Player from '../../src/models/Player.js';
import playersRouter from '../../src/routes/players.js';

// Create a minimal Express app for testing
const app = express();
app.use(express.json());
app.use('/api/players', playersRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

describe('Players API Integration Tests', () => {
  // Sample player data for testing
  const samplePlayer1 = {
    name: 'Mike Trout',
    position: 'CF',
    games: 140,
    atBats: 500,
    runs: 100,
    hits: 150,
    doubles: 30,
    triples: 5,
    homeRuns: 40,
    rbi: 95,
    walks: 80,
    strikeouts: 120,
    stolenBases: 10,
    caughtStealing: 2,
    battingAverage: 0.300,
    onBasePercentage: 0.420,
    sluggingPercentage: 0.600,
    onBasePlusSlugging: 1.020,
    externalId: 'player-1',
  };

  const samplePlayer2 = {
    name: 'Aaron Judge',
    position: 'RF',
    games: 150,
    atBats: 550,
    runs: 110,
    hits: 175,
    doubles: 35,
    triples: 2,
    homeRuns: 55,
    rbi: 120,
    walks: 90,
    strikeouts: 150,
    stolenBases: 5,
    caughtStealing: 1,
    battingAverage: 0.318,
    onBasePercentage: 0.425,
    sluggingPercentage: 0.686,
    onBasePlusSlugging: 1.111,
    externalId: 'player-2',
  };

  beforeEach(async () => {
    // Clear database and insert sample data
    await Player.deleteMany({});
  });

  describe('GET /api/players', () => {
    it('should return an empty array when no players exist', async () => {
      const response = await request(app).get('/api/players');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return all players', async () => {
      await Player.create([samplePlayer1, samplePlayer2]);

      const response = await request(app).get('/api/players');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('hits');
      expect(response.body[0]).toHaveProperty('homeRuns');
    });

    it('should sort players by hits in descending order by default', async () => {
      await Player.create([samplePlayer1, samplePlayer2]);

      const response = await request(app).get('/api/players');

      expect(response.status).toBe(200);
      expect(response.body[0].name).toBe('Aaron Judge'); // 175 hits
      expect(response.body[1].name).toBe('Mike Trout'); // 150 hits
    });

    it('should sort players by hits in ascending order when specified', async () => {
      await Player.create([samplePlayer1, samplePlayer2]);

      const response = await request(app)
        .get('/api/players')
        .query({ sortBy: 'hits', order: 'asc' });

      expect(response.status).toBe(200);
      expect(response.body[0].name).toBe('Mike Trout'); // 150 hits
      expect(response.body[1].name).toBe('Aaron Judge'); // 175 hits
    });

    it('should sort players by homeRuns in descending order', async () => {
      await Player.create([samplePlayer1, samplePlayer2]);

      const response = await request(app)
        .get('/api/players')
        .query({ sortBy: 'homeRuns', order: 'desc' });

      expect(response.status).toBe(200);
      expect(response.body[0].name).toBe('Aaron Judge'); // 55 HRs
      expect(response.body[1].name).toBe('Mike Trout'); // 40 HRs
    });

    it('should sort players by name', async () => {
      await Player.create([samplePlayer2, samplePlayer1]);

      const response = await request(app)
        .get('/api/players')
        .query({ sortBy: 'name', order: 'asc' });

      expect(response.status).toBe(200);
      expect(response.body[0].name).toBe('Aaron Judge');
      expect(response.body[1].name).toBe('Mike Trout');
    });
  });

  describe('GET /api/players/:id', () => {
    it('should return a single player by ID', async () => {
      const player = await Player.create(samplePlayer1);

      const response = await request(app).get(`/api/players/${player._id}`);

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Mike Trout');
      expect(response.body.hits).toBe(150);
      expect(response.body.homeRuns).toBe(40);
    });

    it('should return 404 when player does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';

      const response = await request(app).get(`/api/players/${fakeId}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Player not found');
    });

    it('should return 500 for invalid MongoDB ID format', async () => {
      const response = await request(app).get('/api/players/invalid-id');

      expect(response.status).toBe(500);
    });
  });

  describe('GET /api/players/:id/description', () => {
    it('should return 404 when player does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';

      const response = await request(app).get(`/api/players/${fakeId}/description`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    it('should return cached description if available', async () => {
      const player = await Player.create({
        ...samplePlayer1,
        llmDescription: 'A talented center fielder with great hitting abilities.',
        llmGeneratedAt: new Date(),
      });

      const response = await request(app).get(`/api/players/${player._id}/description`);

      expect(response.status).toBe(200);
      expect(response.body.description).toBe('A talented center fielder with great hitting abilities.');
      expect(response.body.cached).toBe(true);
      expect(response.body).toHaveProperty('generatedAt');
    });

    // Note: Testing actual LLM generation requires mocking the LLM service
    // or having a test API key, which is covered in unit tests
  });

  describe('PATCH /api/players/:id', () => {
    it('should update player statistics', async () => {
      const player = await Player.create(samplePlayer1);

      const response = await request(app)
        .patch(`/api/players/${player._id}`)
        .send({
          hits: 160,
          homeRuns: 45,
        });

      expect(response.status).toBe(200);
      expect(response.body.hits).toBe(160);
      expect(response.body.homeRuns).toBe(45);
      expect(response.body.name).toBe('Mike Trout'); // Unchanged
    });

    it('should update player name', async () => {
      const player = await Player.create(samplePlayer1);

      const response = await request(app)
        .patch(`/api/players/${player._id}`)
        .send({
          name: 'Michael Trout',
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Michael Trout');
    });

    it('should reject negative hits', async () => {
      const player = await Player.create(samplePlayer1);

      const response = await request(app)
        .patch(`/api/players/${player._id}`)
        .send({
          hits: -10,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.details).toContain('hits must be non-negative');
    });

    it('should reject negative homeRuns', async () => {
      const player = await Player.create(samplePlayer1);

      const response = await request(app)
        .patch(`/api/players/${player._id}`)
        .send({
          homeRuns: -5,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.details).toContain('homeRuns must be non-negative');
    });

    it('should reject invalid battingAverage (> 1.0)', async () => {
      const player = await Player.create(samplePlayer1);

      const response = await request(app)
        .patch(`/api/players/${player._id}`)
        .send({
          battingAverage: 1.5,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.details).toContain('battingAverage must be between 0.0 and 1.0');
    });

    it('should reject invalid battingAverage (< 0.0)', async () => {
      const player = await Player.create(samplePlayer1);

      const response = await request(app)
        .patch(`/api/players/${player._id}`)
        .send({
          battingAverage: -0.1,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 when player does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';

      const response = await request(app)
        .patch(`/api/players/${fakeId}`)
        .send({
          hits: 200,
        });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    it('should update multiple fields at once', async () => {
      const player = await Player.create(samplePlayer1);

      const response = await request(app)
        .patch(`/api/players/${player._id}`)
        .send({
          hits: 165,
          homeRuns: 48,
          battingAverage: 0.330,
          runs: 115,
        });

      expect(response.status).toBe(200);
      expect(response.body.hits).toBe(165);
      expect(response.body.homeRuns).toBe(48);
      expect(response.body.battingAverage).toBe(0.330);
      expect(response.body.runs).toBe(115);
    });

    it('should persist updates to database', async () => {
      const player = await Player.create(samplePlayer1);

      await request(app)
        .patch(`/api/players/${player._id}`)
        .send({ hits: 160 });

      const updatedPlayer = await Player.findById(player._id);
      expect(updatedPlayer.hits).toBe(160);
    });
  });

  describe('Data Persistence', () => {
    it('should maintain data integrity across operations', async () => {
      // Create player
      const player = await Player.create(samplePlayer1);
      const playerId = player._id;

      // Read player
      const getResponse = await request(app).get(`/api/players/${playerId}`);
      expect(getResponse.status).toBe(200);
      expect(getResponse.body.hits).toBe(150);

      // Update player
      const patchResponse = await request(app)
        .patch(`/api/players/${playerId}`)
        .send({ hits: 175 });
      expect(patchResponse.status).toBe(200);

      // Verify update
      const verifyResponse = await request(app).get(`/api/players/${playerId}`);
      expect(verifyResponse.status).toBe(200);
      expect(verifyResponse.body.hits).toBe(175);
    });
  });
});
