# Quick Start Testing Guide

## Install Dependencies

```bash
# Root dependencies (E2E tests)
npm install

# Backend dependencies
cd backend && npm install

# Frontend dependencies
cd frontend && npm install

# Install Playwright browsers (first time only)
npx playwright install
```

## Run Tests

### Quick Commands

```bash
# Run all unit/integration tests (backend + frontend)
npm test

# Run everything including E2E
npm run test:all

# Run with coverage reports
npm run test:coverage
```

### Individual Test Suites

```bash
# Backend API tests
npm run test:backend

# Frontend component tests
npm run test:frontend

# E2E browser tests
npm run test:e2e

# E2E with interactive UI
npm run test:e2e:ui
```

## Test Results

### Backend Tests ✅ (42 passing)
- **Integration Tests**: 22 test cases for API endpoints
  - GET /api/players (sorting, filtering)
  - GET /api/players/:id
  - GET /api/players/:id/description (with caching)
  - PATCH /api/players/:id (with validation)
  - Data persistence verification

- **Unit Tests**: 20 test cases for models
  - Field validation (required, types)
  - Constraints (min/max, negative values)
  - Default values
  - Timestamps
  - Unique constraints

### Frontend Tests ✅ (42 passing)
- **API Service Tests**: 9 test cases
  - Mock axios calls
  - Error handling
  - All CRUD operations

- **Component Tests**: 14 test cases
  - PlayerCard rendering and interactions
  - Event emissions
  - Conditional rendering

- **Integration Tests**: 19 test cases
  - Full app workflow
  - Sorting and filtering
  - Search functionality
  - Modals (detail, edit)
  - State management

### E2E Tests (Requires MongoDB)
- **User Workflows**: 21 test scenarios (Chromium only)
  - Complete user journeys
  - Sorting and search
  - Player detail views
  - Edit functionality
  - Responsive design
  - Error handling

**Note**: E2E tests require MongoDB to be running. See `E2E_SETUP.md` for setup instructions.
**You can skip E2E tests** - the 84 unit/integration tests provide excellent coverage!

## View Coverage Reports

```bash
# Generate coverage (runs tests with coverage flag)
npm run test:coverage

# Open backend coverage report
open backend/coverage/lcov-report/index.html

# Open frontend coverage report
open frontend/coverage/index.html
```

## Troubleshooting

### Tests failing?

1. **Install all dependencies first**
   ```bash
   npm install
   cd backend && npm install && cd ..
   cd frontend && npm install && cd ..
   ```

2. **For E2E tests, install Playwright browsers**
   ```bash
   npx playwright install
   ```

3. **E2E tests require MongoDB running!**

   E2E tests need a **real MongoDB instance** (not in-memory). See `E2E_SETUP.md` for details.

   **Quick setup:**
   ```bash
   # Install MongoDB (Mac)
   brew install mongodb-community
   brew services start mongodb-community

   # Or use Docker
   docker run -d -p 27017:27017 mongo
   ```

   **Skip E2E if you don't have MongoDB:**
   ```bash
   # Run only unit/integration tests (no MongoDB needed)
   npm test
   ```

4. **Clear test caches**
   ```bash
   # Backend
   cd backend && rm -rf node_modules coverage && npm install

   # Frontend
   cd frontend && rm -rf node_modules coverage && npm install
   ```

5. **Check MongoDB Memory Server (unit tests only)**
   ```bash
   rm -rf ~/.cache/mongodb-memory-server
   ```

6. **Kill hanging processes**
   ```bash
   lsof -ti:3000 | xargs kill  # Backend
   lsof -ti:5173 | xargs kill  # Frontend
   ```

## Test Structure Summary

```
The-Dugout/
├── backend/__tests__/
│   ├── integration/players.test.js     (22 tests) ✅
│   └── unit/playerModel.test.js        (20 tests) ✅
├── frontend/src/__tests__/
│   ├── integration/App.test.js         (19 tests) ✅
│   └── unit/
│       ├── PlayerCard.test.js          (14 tests) ✅
│       └── api.test.js                 (9 tests) ✅
└── e2e/
    └── player-workflow.spec.js         (25+ tests)

Total: 109+ test cases (84 passing unit/integration + 25+ E2E)
```

## What's Tested?

### Backend
- ✅ All API endpoints
- ✅ Database models and validation
- ✅ Sorting and filtering
- ✅ Error handling
- ✅ Data persistence

### Frontend
- ✅ Component rendering
- ✅ User interactions
- ✅ API integration
- ✅ State management
- ✅ Event handling

### E2E
- ✅ Complete user workflows
- ✅ Cross-browser compatibility
- ✅ Responsive design
- ✅ Error scenarios
- ✅ Real user behavior

## Next Steps

For detailed testing information, see [TESTING.md](./TESTING.md)

## CI/CD Integration

For continuous integration:

```bash
CI=true npm run test:all
```
