# Testing Guide for The Dugout Baseball Stats App

This document provides comprehensive information about testing the Baseball Stats application.

## Table of Contents

- [Overview](#overview)
- [Test Structure](#test-structure)
- [Backend Testing](#backend-testing)
- [Frontend Testing](#frontend-testing)
- [End-to-End Testing](#end-to-end-testing)
- [Running Tests](#running-tests)
- [Test Coverage](#test-coverage)
- [Writing New Tests](#writing-new-tests)
- [Troubleshooting](#troubleshooting)

## Overview

The project uses multiple testing frameworks to ensure comprehensive coverage:

- **Backend**: Jest + Supertest + MongoDB Memory Server
- **Frontend**: Vitest + Vue Test Utils
- **E2E**: Playwright

## Test Structure

```
The-Dugout/
├── backend/
│   ├── __tests__/
│   │   ├── setup.js                 # Test configuration
│   │   ├── integration/             # API integration tests
│   │   │   └── players.test.js
│   │   └── unit/                    # Unit tests
│   │       └── playerModel.test.js
│   └── jest.config.js
├── frontend/
│   ├── src/
│   │   └── __tests__/
│   │       ├── setup.js             # Test configuration
│   │       ├── integration/         # Component integration tests
│   │       │   └── App.test.js
│   │       └── unit/                # Component unit tests
│   │           ├── PlayerCard.test.js
│   │           └── api.test.js
│   └── vitest.config.js
└── e2e/
    ├── player-workflow.spec.js      # E2E workflow tests
    └── playwright.config.js
```

## Backend Testing

### Technologies
- **Jest**: Test framework
- **Supertest**: HTTP assertion library
- **MongoDB Memory Server**: In-memory MongoDB for testing

### Test Types

#### Unit Tests
Test individual components in isolation:
- Model validation
- Default values
- Field constraints
- Timestamps

#### Integration Tests
Test API endpoints with database interactions:
- GET `/api/players` - List players with sorting
- GET `/api/players/:id` - Get single player
- GET `/api/players/:id/description` - Get/generate player description
- PATCH `/api/players/:id` - Update player

### Running Backend Tests

```bash
# From project root
npm run test:backend

# From backend directory
cd backend
npm test

# Watch mode
npm run test:watch

# With coverage
npm run test:coverage
```

### Test Database
Tests use MongoDB Memory Server, which:
- Creates an in-memory database for each test run
- Automatically cleans up after tests
- Provides isolation between test suites
- No need for a real MongoDB instance

## Frontend Testing

### Technologies
- **Vitest**: Fast unit test framework
- **Vue Test Utils**: Official Vue testing library
- **jsdom**: Browser environment simulation

### Test Types

#### Component Unit Tests
Test individual Vue components:
- Props rendering
- Event emissions
- Computed properties
- User interactions

#### Integration Tests
Test component interactions and data flow:
- App state management
- Component communication
- API integration
- User workflows

### Running Frontend Tests

```bash
# From project root
npm run test:frontend

# From frontend directory
cd frontend
npm test

# With UI
npm run test:ui

# With coverage
npm run test:coverage
```

### Mocking
Tests mock external dependencies:
- Axios for API calls
- Browser APIs
- Environment variables

## End-to-End Testing

### Technologies
- **Playwright**: Cross-browser E2E testing

### Test Scenarios
1. **Player List Display**
   - App loads correctly
   - Players are displayed
   - Stats are visible

2. **Sorting Functionality**
   - Sort by hits
   - Sort by home runs
   - Toggle sort order

3. **Search Functionality**
   - Filter players by name
   - Clear search
   - No results handling

4. **Player Detail Modal**
   - Open detail view
   - Display player description
   - Close modal

5. **Player Edit Functionality**
   - Open edit modal
   - Update player stats
   - Save changes

6. **Full User Workflow**
   - Complete end-to-end journey
   - Multiple feature interactions

7. **Responsive Design**
   - Mobile viewport
   - Tablet viewport

### Running E2E Tests

```bash
# From project root
npm run test:e2e

# With UI mode
npm run test:e2e:ui

# Debug mode
npm run test:e2e:debug

# Install browsers (first time only)
npx playwright install
```

### Prerequisites for E2E Tests
E2E tests require both backend and frontend to be running. The Playwright config automatically starts them:
- Backend: `http://localhost:3000`
- Frontend: `http://localhost:5173`

## Running Tests

### Run All Tests
```bash
# Unit + Integration tests (backend + frontend)
npm test

# All tests including E2E
npm run test:all
```

### Run Specific Test Suites
```bash
# Backend only
npm run test:backend

# Frontend only
npm run test:frontend

# E2E only
npm run test:e2e
```

### Run Specific Test Files
```bash
# Backend - specific file
cd backend
npx jest __tests__/integration/players.test.js

# Frontend - specific file
cd frontend
npx vitest src/__tests__/unit/PlayerCard.test.js

# E2E - specific file
npx playwright test e2e/player-workflow.spec.js
```

### Run with Coverage
```bash
# Backend + Frontend coverage
npm run test:coverage

# Backend coverage only
cd backend && npm run test:coverage

# Frontend coverage only
cd frontend && npm run test:coverage
```

## Test Coverage

Coverage reports show which parts of the code are tested:

### Backend Coverage
- Located in `backend/coverage/`
- Open `backend/coverage/lcov-report/index.html` in browser

### Frontend Coverage
- Located in `frontend/coverage/`
- Open `frontend/coverage/index.html` in browser

### Coverage Goals
- Aim for >80% code coverage
- Critical paths should have 100% coverage
- Focus on meaningful tests over coverage metrics

## Writing New Tests

### Backend Test Example
```javascript
import { describe, it, expect } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';

describe('New Feature', () => {
  it('should perform expected behavior', async () => {
    const response = await request(app)
      .get('/api/endpoint')
      .expect(200);

    expect(response.body).toHaveProperty('data');
  });
});
```

### Frontend Test Example
```javascript
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import MyComponent from '../../components/MyComponent.vue';

describe('MyComponent.vue', () => {
  it('should render correctly', () => {
    const wrapper = mount(MyComponent, {
      props: { title: 'Test' }
    });

    expect(wrapper.text()).toContain('Test');
  });
});
```

### E2E Test Example
```javascript
const { test, expect } = require('@playwright/test');

test('should complete user workflow', async ({ page }) => {
  await page.goto('/');
  await page.click('.player-card');
  await expect(page.locator('.modal')).toBeVisible();
});
```

## Troubleshooting

### Common Issues

#### MongoDB Memory Server Fails to Start
```bash
# Clear MongoDB binary cache
rm -rf ~/.cache/mongodb-memory-server
```

#### Port Already in Use
```bash
# Kill processes on ports 3000 and 5173
lsof -ti:3000 | xargs kill
lsof -ti:5173 | xargs kill
```

#### Playwright Browser Not Installed
```bash
npx playwright install
```

#### Jest/Vitest Hangs
- Check for open database connections
- Ensure `afterAll()` cleanup is working
- Look for unresolved promises

#### Test Timeouts
- Increase timeout in test config
- Check for slow API calls
- Verify external services are mocked

### Debug Mode

#### Backend Tests
```bash
cd backend
node --inspect-brk node_modules/.bin/jest --runInBand
```

#### Frontend Tests
```bash
cd frontend
npx vitest --inspect-brk
```

#### E2E Tests
```bash
npm run test:e2e:debug
```

## Continuous Integration

For CI/CD pipelines, use:

```bash
# Run all tests in CI mode
CI=true npm run test:all

# Individual test suites
CI=true npm run test:backend
CI=true npm run test:frontend
CI=true npm run test:e2e
```

CI mode differences:
- No watch mode
- Retry failed tests
- Strict error handling
- Parallel execution disabled for E2E

## Best Practices

1. **Test Isolation**: Each test should be independent
2. **Descriptive Names**: Use clear, descriptive test names
3. **Arrange-Act-Assert**: Follow AAA pattern
4. **Mock External Deps**: Don't rely on external services
5. **Clean Up**: Always clean up after tests
6. **Fast Tests**: Keep unit tests fast (<100ms each)
7. **Real Scenarios**: E2E tests should match user behavior
8. **Coverage != Quality**: Write meaningful tests, not just coverage

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Vitest Documentation](https://vitest.dev/)
- [Vue Test Utils](https://test-utils.vuejs.org/)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Best Practices](https://testingjavascript.com/)
