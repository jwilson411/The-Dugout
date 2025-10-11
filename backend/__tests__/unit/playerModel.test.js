import { describe, it, expect } from '@jest/globals';
import Player from '../../src/models/Player.js';

describe('Player Model Unit Tests', () => {
  describe('Model Validation', () => {
    it('should create a valid player with required fields', async () => {
      const validPlayer = new Player({
        name: 'Test Player',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
      });

      const savedPlayer = await validPlayer.save();

      expect(savedPlayer._id).toBeDefined();
      expect(savedPlayer.name).toBe('Test Player');
      expect(savedPlayer.hits).toBe(100);
      expect(savedPlayer.homeRuns).toBe(25);
      expect(savedPlayer.battingAverage).toBe(0.300);
    });

    it('should fail validation without required name field', async () => {
      const invalidPlayer = new Player({
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
      });

      await expect(invalidPlayer.save()).rejects.toThrow();
    });

    it('should fail validation with empty name', async () => {
      const invalidPlayer = new Player({
        name: '',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
      });

      await expect(invalidPlayer.save()).rejects.toThrow();
    });

    it('should fail validation with negative hits', async () => {
      const invalidPlayer = new Player({
        name: 'Test Player',
        hits: -10,
        homeRuns: 25,
        battingAverage: 0.300,
      });

      await expect(invalidPlayer.save()).rejects.toThrow();
    });

    it('should fail validation with negative homeRuns', async () => {
      const invalidPlayer = new Player({
        name: 'Test Player',
        hits: 100,
        homeRuns: -5,
        battingAverage: 0.300,
      });

      await expect(invalidPlayer.save()).rejects.toThrow();
    });

    it('should fail validation with battingAverage > 1.0', async () => {
      const invalidPlayer = new Player({
        name: 'Test Player',
        hits: 100,
        homeRuns: 25,
        battingAverage: 1.5,
      });

      await expect(invalidPlayer.save()).rejects.toThrow();
    });

    it('should fail validation with battingAverage < 0.0', async () => {
      const invalidPlayer = new Player({
        name: 'Test Player',
        hits: 100,
        homeRuns: 25,
        battingAverage: -0.1,
      });

      await expect(invalidPlayer.save()).rejects.toThrow();
    });

    it('should trim whitespace from name', async () => {
      const player = new Player({
        name: '  Test Player  ',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.name).toBe('Test Player');
    });

    it('should accept valid battingAverage of 0.0', async () => {
      const player = new Player({
        name: 'Test Player',
        hits: 0,
        homeRuns: 0,
        battingAverage: 0.0,
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.battingAverage).toBe(0.0);
    });

    it('should accept valid battingAverage of 1.0', async () => {
      const player = new Player({
        name: 'Perfect Player',
        hits: 100,
        homeRuns: 25,
        battingAverage: 1.0,
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.battingAverage).toBe(1.0);
    });
  });

  describe('Optional Fields', () => {
    it('should create player with all optional fields', async () => {
      const player = new Player({
        name: 'Complete Player',
        position: 'SS',
        games: 162,
        atBats: 600,
        runs: 100,
        hits: 180,
        doubles: 40,
        triples: 5,
        homeRuns: 30,
        rbi: 95,
        walks: 70,
        strikeouts: 120,
        stolenBases: 15,
        caughtStealing: 3,
        battingAverage: 0.300,
        onBasePercentage: 0.375,
        sluggingPercentage: 0.500,
        onBasePlusSlugging: 0.875,
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.position).toBe('SS');
      expect(savedPlayer.games).toBe(162);
      expect(savedPlayer.atBats).toBe(600);
      expect(savedPlayer.onBasePercentage).toBe(0.375);
    });

    it('should create player without optional fields', async () => {
      const player = new Player({
        name: 'Minimal Player',
        hits: 50,
        homeRuns: 10,
        battingAverage: 0.250,
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.name).toBe('Minimal Player');
      expect(savedPlayer.position).toBeUndefined();
      expect(savedPlayer.games).toBeUndefined();
    });
  });

  describe('LLM Description Fields', () => {
    it('should store and retrieve LLM description', async () => {
      const player = new Player({
        name: 'Test Player',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
        llmDescription: 'A talented player with great potential.',
        llmGeneratedAt: new Date(),
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.llmDescription).toBe('A talented player with great potential.');
      expect(savedPlayer.llmGeneratedAt).toBeInstanceOf(Date);
    });

    it('should enforce maximum length for LLM description', async () => {
      const longDescription = 'A'.repeat(1001);
      const player = new Player({
        name: 'Test Player',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
        llmDescription: longDescription,
      });

      await expect(player.save()).rejects.toThrow();
    });
  });

  describe('External ID', () => {
    it('should store external ID for API sync', async () => {
      const player = new Player({
        name: 'Test Player',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
        externalId: 'api-player-123',
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.externalId).toBe('api-player-123');
    });

    it('should enforce unique external ID', async () => {
      const player1 = new Player({
        name: 'Player 1',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
        externalId: 'duplicate-id',
      });

      await player1.save();

      const player2 = new Player({
        name: 'Player 2',
        hits: 120,
        homeRuns: 30,
        battingAverage: 0.320,
        externalId: 'duplicate-id',
      });

      await expect(player2.save()).rejects.toThrow();
    });

    it('should allow multiple players without external ID', async () => {
      const player1 = new Player({
        name: 'Player 1',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
      });

      const player2 = new Player({
        name: 'Player 2',
        hits: 120,
        homeRuns: 30,
        battingAverage: 0.320,
      });

      await player1.save();
      await player2.save();

      expect(player1._id).toBeDefined();
      expect(player2._id).toBeDefined();
    });
  });

  describe('Timestamps', () => {
    it('should automatically add createdAt and updatedAt timestamps', async () => {
      const player = new Player({
        name: 'Test Player',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.createdAt).toBeInstanceOf(Date);
      expect(savedPlayer.updatedAt).toBeInstanceOf(Date);
    });

    it('should update updatedAt timestamp on modification', async () => {
      const player = new Player({
        name: 'Test Player',
        hits: 100,
        homeRuns: 25,
        battingAverage: 0.300,
      });

      const savedPlayer = await player.save();
      const originalUpdatedAt = savedPlayer.updatedAt;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      savedPlayer.hits = 150;
      await savedPlayer.save();

      expect(savedPlayer.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('Default Values', () => {
    it('should set default value of 0 for hits', async () => {
      const player = new Player({
        name: 'Test Player',
        battingAverage: 0.000,
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.hits).toBe(0);
    });

    it('should set default value of 0 for homeRuns', async () => {
      const player = new Player({
        name: 'Test Player',
        hits: 0,
        battingAverage: 0.000,
      });

      const savedPlayer = await player.save();

      expect(savedPlayer.homeRuns).toBe(0);
    });
  });
});
