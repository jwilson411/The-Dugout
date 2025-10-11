import { vi } from 'vitest';

// Mock API base URL for testing
global.API_BASE_URL = 'http://localhost:3000';

// Setup global mocks
global.fetch = vi.fn();

// Suppress console output during tests (optional)
// Uncomment the following to suppress console.error in tests
// global.console = {
//   ...console,
//   error: vi.fn(),
//   warn: vi.fn(),
//   log: vi.fn(),
// };

// Clean up after each test
afterEach(() => {
  vi.clearAllMocks();
});
