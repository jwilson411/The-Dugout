# E2E Test Setup Guide

## Prerequisites

E2E tests require **both the backend AND frontend to be running** with a **real MongoDB instance**.

### Why Real MongoDB is Needed

- Backend unit tests use MongoDB Memory Server (in-memory)
- E2E tests need actual HTTP servers running, which require real MongoDB
- The Playwright config automatically starts servers, but MongoDB must already be running

## Setup Steps

### 1. Install MongoDB

**Option A: Using Homebrew (Mac)**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Option B: Using Docker**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Option C: MongoDB Atlas (Cloud)**
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get connection string
- Update `.env` in backend folder

### 2. Configure Backend

Make sure your `backend/.env` file has the correct MongoDB URI:

```bash
# For local MongoDB
MONGODB_URI=mongodb://localhost:27017/baseball-stats

# For Docker
MONGODB_URI=mongodb://localhost:27017/baseball-stats

# For MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/baseball-stats
```

### 3. Verify MongoDB is Running

```bash
# Check if MongoDB is accessible
mongosh --eval "db.version()"

# Or check if the port is open
lsof -i :27017
```

### 4. Install Playwright Browsers

```bash
npx playwright install
```

### 5. Run E2E Tests

**Option A: Let Playwright start servers (recommended)**
```bash
npm run test:e2e
```

**Option B: Manually start servers first**
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev

# Terminal 3 - Tests
npm run test:e2e
```

## Configuration

The Playwright config (`playwright.config.js`) is set to:
- **Test only Chromium** by default (faster)
- **Auto-start** backend and frontend servers
- **Reuse existing servers** if already running
- **Single worker** for stability

To test all browsers (Chromium, Firefox, WebKit), uncomment the browser configs in `playwright.config.js`.

## Troubleshooting

### Error: "Timeout waiting for .player-card"

**Cause**: The backend isn't connecting to MongoDB

**Solutions**:
1. Verify MongoDB is running: `mongosh`
2. Check backend logs for MongoDB connection errors
3. Verify `MONGODB_URI` in `backend/.env`
4. Make sure the database name matches

### Error: "ECONNREFUSED localhost:3000"

**Cause**: Backend server failed to start

**Solutions**:
1. Check if port 3000 is already in use: `lsof -i :3000`
2. Check backend dependencies: `cd backend && npm install`
3. Try starting backend manually to see error: `cd backend && npm run dev`

### Error: "ECONNREFUSED localhost:5173"

**Cause**: Frontend server failed to start

**Solutions**:
1. Check if port 5173 is already in use: `lsof -i :5173`
2. Check frontend dependencies: `cd frontend && npm install`
3. Try starting frontend manually to see error: `cd frontend && npm run dev`

### Error: "Browser executable doesn't exist"

**Cause**: Playwright browsers not installed

**Solution**:
```bash
npx playwright install
```

## Running Specific Tests

```bash
# Run only one test file
npx playwright test e2e/player-workflow.spec.js

# Run only one test case
npx playwright test -g "should display the app title"

# Run with UI mode (interactive)
npm run test:e2e:ui

# Run in debug mode
npm run test:e2e:debug

# Run headed (see browser)
npx playwright test --headed
```

## Test Results

After running tests, view the HTML report:
```bash
npx playwright show-report
```

Screenshots and videos of failures are saved in:
- `test-results/` - Individual test artifacts
- `playwright-report/` - HTML report

## Alternative: Skip E2E Tests

If you don't want to set up MongoDB for E2E tests, you can still run unit and integration tests:

```bash
# Run only unit/integration tests (no MongoDB needed)
npm test

# This runs backend and frontend tests with in-memory databases
```

## CI/CD Setup

For CI environments, use MongoDB as a service:

**GitHub Actions Example:**
```yaml
services:
  mongodb:
    image: mongo:latest
    ports:
      - 27017:27017

env:
  MONGODB_URI: mongodb://localhost:27017/baseball-stats-test
```

**GitLab CI Example:**
```yaml
services:
  - mongo:latest

variables:
  MONGODB_URI: mongodb://mongo:27017/baseball-stats-test
```

## Performance Tips

1. **Reuse servers**: The config will reuse already-running servers (faster)
2. **Test only Chromium**: Cross-browser testing is slower (use when needed)
3. **Run tests serially**: Parallel tests can cause flakiness with shared database
4. **Use local MongoDB**: Faster than cloud databases for testing

## Summary

✅ Unit/Integration tests: **No setup needed** (MongoDB Memory Server)
⚠️ E2E tests: **Requires real MongoDB** + both servers running

The E2E tests are comprehensive but optional. The 84 unit/integration tests provide excellent coverage without requiring MongoDB setup!
