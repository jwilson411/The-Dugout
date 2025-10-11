import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock axios before importing the API module
vi.mock('axios', () => {
  return {
    default: {
      create: vi.fn(() => ({
        get: vi.fn(),
        post: vi.fn(),
        patch: vi.fn(),
        delete: vi.fn(),
        interceptors: {
          request: { use: vi.fn(), eject: vi.fn() },
          response: { use: vi.fn(), eject: vi.fn() },
        },
      })),
    },
  };
});

describe('API Service', () => {
  let api;
  let axiosInstance;

  beforeEach(async () => {
    vi.clearAllMocks();

    // Dynamically import axios and the API module
    const axios = await import('axios');
    axiosInstance = {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
      interceptors: {
        request: { use: vi.fn(), eject: vi.fn() },
        response: { use: vi.fn(), eject: vi.fn() },
      },
    };
    axios.default.create.mockReturnValue(axiosInstance);

    // Clear the module cache and re-import
    vi.resetModules();
    api = await import('../../services/api.js');
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchPlayers', () => {
    it('should fetch players with default sort parameters', async () => {
      const mockData = [
        { _id: '1', name: 'Player 1', hits: 100 },
        { _id: '2', name: 'Player 2', hits: 150 },
      ];

      axiosInstance.get.mockResolvedValue({ data: mockData });

      const result = await api.fetchPlayers();

      expect(axiosInstance.get).toHaveBeenCalledWith('/players', {
        params: { sortBy: 'hits', order: 'desc' },
      });
      expect(result).toEqual(mockData);
    });

    it('should fetch players with custom sort parameters', async () => {
      const mockData = [
        { _id: '1', name: 'Player 1', homeRuns: 30 },
        { _id: '2', name: 'Player 2', homeRuns: 40 },
      ];

      axiosInstance.get.mockResolvedValue({ data: mockData });

      const result = await api.fetchPlayers('homeRuns', 'asc');

      expect(axiosInstance.get).toHaveBeenCalledWith('/players', {
        params: { sortBy: 'homeRuns', order: 'asc' },
      });
      expect(result).toEqual(mockData);
    });

    it('should handle API errors', async () => {
      const mockError = new Error('Network error');
      axiosInstance.get.mockRejectedValue(mockError);

      await expect(api.fetchPlayers()).rejects.toThrow('Network error');
    });
  });

  describe('fetchPlayerById', () => {
    it('should fetch a single player by ID', async () => {
      const mockPlayer = {
        _id: '123',
        name: 'Mike Trout',
        hits: 150,
        homeRuns: 40,
      };

      axiosInstance.get.mockResolvedValue({ data: mockPlayer });

      const result = await api.fetchPlayerById('123');

      expect(axiosInstance.get).toHaveBeenCalledWith('/players/123');
      expect(result).toEqual(mockPlayer);
    });

    it('should handle 404 errors', async () => {
      const mockError = {
        response: {
          status: 404,
          data: { error: 'Player not found' },
        },
      };

      axiosInstance.get.mockRejectedValue(mockError);

      await expect(api.fetchPlayerById('nonexistent')).rejects.toEqual(mockError);
    });
  });

  describe('fetchPlayerDescription', () => {
    it('should fetch player description', async () => {
      const mockDescription = {
        description: 'A talented center fielder',
        cached: true,
        generatedAt: '2024-01-01T00:00:00.000Z',
      };

      axiosInstance.get.mockResolvedValue({ data: mockDescription });

      const result = await api.fetchPlayerDescription('123');

      expect(axiosInstance.get).toHaveBeenCalledWith('/players/123/description');
      expect(result).toEqual(mockDescription);
    });

    it('should handle description generation errors', async () => {
      const mockError = {
        response: {
          status: 503,
          data: { error: 'Failed to generate description' },
        },
      };

      axiosInstance.get.mockRejectedValue(mockError);

      await expect(api.fetchPlayerDescription('123')).rejects.toEqual(mockError);
    });
  });

  describe('updatePlayer', () => {
    it('should update player data', async () => {
      const updateData = {
        hits: 160,
        homeRuns: 45,
      };

      const updatedPlayer = {
        _id: '123',
        name: 'Mike Trout',
        hits: 160,
        homeRuns: 45,
      };

      axiosInstance.patch.mockResolvedValue({ data: updatedPlayer });

      const result = await api.updatePlayer('123', updateData);

      expect(axiosInstance.patch).toHaveBeenCalledWith('/players/123', updateData);
      expect(result).toEqual(updatedPlayer);
    });

    it('should handle validation errors', async () => {
      const invalidData = {
        hits: -10,
      };

      const mockError = {
        response: {
          status: 400,
          data: {
            error: 'Validation failed',
            details: 'hits must be non-negative',
          },
        },
      };

      axiosInstance.patch.mockRejectedValue(mockError);

      await expect(api.updatePlayer('123', invalidData)).rejects.toEqual(mockError);
    });
  });
});
