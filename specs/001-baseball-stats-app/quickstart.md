# Quickstart Guide: Baseball Player Stats Application

**Last Updated**: 2025-10-07
**Feature Branch**: 001-baseball-stats-app

## Overview

This guide walks through setting up and running the baseball player stats application for development and demo purposes.

---

## Prerequisites

### Required Software

- **Node.js**: Version 18+ ([Download](https://nodejs.org/))
- **npm**: Comes with Node.js
- **MongoDB**: Use MongoDB Atlas (cloud) - no local installation needed
- **OpenAI API Key**: Sign up at [platform.openai.com](https://platform.openai.com/)
- **Git**: For version control

### Verify Prerequisites

```bash
node --version    # Should be v18.x.x or higher
npm --version     # Should be v9.x.x or higher
```

---

## Initial Setup

### 1. MongoDB Atlas Setup

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for free account
3. Create a new free cluster (M0 tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
6. Replace `<password>` with your actual password
7. Add `/baseball-stats` at the end (database name)

**Example connection string**:
```
mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/baseball-stats
```

### 2. OpenAI API Key

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Sign in or create account
3. Click "Create new secret key"
4. Copy the key (starts with `sk-proj-...`)
5. **Important**: Save it somewhere safe - you can't see it again!

---

## Project Setup

### Clone and Initialize

```bash
# If starting fresh (no code yet)
cd /Users/jammin411/Work/Personal/Code/The-Dugout
git checkout 001-baseball-stats-app

# Verify you're on the feature branch
git branch --show-current  # Should show: 001-baseball-stats-app
```

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Initialize npm project (if not already done)
npm init -y

# Install dependencies
npm install express mongoose cors dotenv axios openai

# Install dev dependencies
npm install --save-dev nodemon

# Create .env file
cat > .env <<EOF
# MongoDB Connection
MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.abc123.mongodb.net/baseball-stats

# OpenAI API
OPENAI_API_KEY=sk-proj-your-key-here

# Server Config
PORT=3000
NODE_ENV=development

# External API
BASEBALL_API_URL=https://api.hirefraction.com/api/test/baseball
EOF

# Create .env.example (for git)
cat > .env.example <<EOF
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/baseball-stats
OPENAI_API_KEY=sk-proj-your-key-here
PORT=3000
NODE_ENV=development
BASEBALL_API_URL=https://api.hirefraction.com/api/test/baseball
EOF

# Add dev script to package.json
# (Update package.json to include: "dev": "nodemon src/server.js")
```

**Update `package.json`** to include:
```json
{
  "name": "baseball-stats-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js"
  }
}
```

### Frontend Setup

```bash
# Navigate back to root
cd ..

# Create Vue project with Vite
npm create vite@latest frontend -- --template vue

# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Install additional dependencies
npm install axios

# Create .env file
cat > .env <<EOF
# Backend API URL
VITE_API_URL=http://localhost:3000/api
EOF

# Create .env.example (for git)
cat > .env.example <<EOF
VITE_API_URL=http://localhost:3000/api
EOF
```

---

## Running the Application

### Start Backend (Terminal 1)

```bash
cd backend
npm run dev
```

**Expected output**:
```
[nodemon] starting `node src/server.js`
🚀 Server running on http://localhost:3000
✅ MongoDB connected successfully
🔄 Syncing players from external API...
✅ Synced 52 players (5 new, 47 updated)
```

**Troubleshooting**:
- **MongoDB connection error**: Check your `MONGODB_URI` in `.env`
- **Port already in use**: Change `PORT` in `.env` to `3001`
- **External API error**: Check internet connection, API may be temporarily down

### Start Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

**Expected output**:
```
VITE v5.x.x ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

### Access the Application

Open browser and navigate to: **http://localhost:5173**

---

## Manual Testing Checklist

Use this checklist to verify all features work before the demo:

### ✅ Backend Health Checks

- [ ] Backend starts without errors
- [ ] MongoDB connection successful (see "MongoDB connected" in console)
- [ ] External API sync completes (see "Synced X players" in console)
- [ ] Can access http://localhost:3000/api/players in browser (should return JSON array)

### ✅ Feature 1: View Player List

- [ ] Frontend loads without console errors
- [ ] Player list displays on main page
- [ ] All players show name, hits, home runs, batting average
- [ ] List is readable and properly formatted

### ✅ Feature 2: Sort Players

- [ ] "Sort by Hits" button/control exists
- [ ] Clicking "Sort by Hits" reorders list (highest to lowest)
- [ ] Toggle sort order (ascending/descending) works
- [ ] "Sort by Home Runs" button/control exists
- [ ] Clicking "Sort by Home Runs" reorders list correctly
- [ ] Sort is visually responsive (no lag)

### ✅ Feature 3: LLM-Generated Descriptions

- [ ] Clicking a player opens detail view
- [ ] Loading indicator appears while generating description
- [ ] LLM description appears within 10 seconds
- [ ] Description is relevant to player (mentions stats, name)
- [ ] Clicking same player again loads cached description instantly (<500ms)
- [ ] "Back" or close button returns to player list

### ✅ Feature 4: Edit Player Data

- [ ] "Edit" button appears on player detail or card
- [ ] Clicking "Edit" opens form pre-populated with player data
- [ ] Can modify hits, home runs, batting average
- [ ] Negative numbers are rejected (validation works)
- [ ] Clicking "Save" updates the player
- [ ] Updated data persists after page refresh
- [ ] "Cancel" button closes form without saving

### ✅ Error Handling

- [ ] Stop backend → frontend shows appropriate error when trying to fetch players
- [ ] Invalid edit (e.g., negative number) → error message displays
- [ ] LLM API failure → error message with retry option

### ✅ Demo Preparation

- [ ] Pre-generate LLM descriptions for 3-5 popular players (click each once)
- [ ] Verify sort works in both directions for hits and home runs
- [ ] Test edit flow end-to-end at least once
- [ ] Clear browser console (Cmd+K or Ctrl+L) before demo
- [ ] Restart backend to ensure clean startup logs

---

## Common Issues and Solutions

### Issue: MongoDB Connection Failed

**Error**: `MongooseError: Could not connect to any servers in your MongoDB Atlas cluster`

**Solutions**:
1. Check `MONGODB_URI` in `.env` has correct username/password
2. Verify MongoDB Atlas IP whitelist allows your IP (or use 0.0.0.0/0 for demo)
3. Ensure database user has read/write permissions

### Issue: CORS Error in Browser

**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solutions**:
1. Verify backend has `cors()` middleware enabled
2. Check frontend `.env` has correct `VITE_API_URL`
3. Ensure backend is running on expected port (3000)

### Issue: OpenAI API Error

**Error**: `401 Unauthorized` or `Invalid API key`

**Solutions**:
1. Verify `OPENAI_API_KEY` in backend `.env` is correct
2. Check API key hasn't been revoked at platform.openai.com
3. Ensure you have credit balance in OpenAI account

### Issue: External Baseball API Fails

**Error**: `Failed to fetch from baseball API`

**Solutions**:
1. Check internet connection
2. Verify API URL: https://api.hirefraction.com/api/test/baseball
3. Fallback: App should continue working with cached DB data
4. Manual sync: Call `POST http://localhost:3000/api/sync` to retry

### Issue: Frontend Won't Load Players

**Symptoms**: Empty page, "Loading..." forever

**Solutions**:
1. Check browser console for errors (F12 → Console tab)
2. Verify backend is running (should see logs in terminal)
3. Test backend directly: `curl http://localhost:3000/api/players`
4. Check network tab in browser dev tools for failed requests

---

## Development Workflow

### Making Changes

**Backend changes** (e.g., adding new route):
1. Edit files in `backend/src/`
2. Nodemon auto-restarts server
3. Test via `curl` or browser

**Frontend changes** (e.g., updating Vue component):
1. Edit files in `frontend/src/`
2. Vite hot-reloads automatically
3. See changes instantly in browser

### Debugging

**Backend**:
- Add `console.log()` statements in code
- Check terminal running `npm run dev` for output
- Use `try-catch` blocks to catch errors

**Frontend**:
- Use Vue DevTools browser extension
- Check browser console (F12 → Console)
- Use `console.log()` in Vue components

---

## Demo Script

Use this script for the interview demo:

### 1. Show Application Running (30 seconds)

"Here's the baseball player stats application running. As you can see, we have a list of players with their statistics displayed."

### 2. Demonstrate Sorting (30 seconds)

"I can sort the players by hits..." *(click Sort by Hits)*

"...and by home runs." *(click Sort by Home Runs)*

"The sorting happens instantly using Vue's reactivity."

### 3. Show LLM Integration (1 minute)

"When I click on a player..." *(click a player you've pre-cached)*

"...an AI-generated description appears. This was generated using OpenAI's API and cached in MongoDB for fast retrieval."

*(Click another player without cached description)*

"For a player we haven't viewed yet, you can see the loading indicator while the description generates."

### 4. Demonstrate Edit Feature (1 minute)

"I can also edit player statistics. Let me click Edit..." *(click Edit button)*

"...update the hits and home runs..." *(change values)*

"...and save." *(click Save)*

"If I refresh the page..." *(refresh browser)*

"...the changes persist because they're stored in MongoDB."

### 5. Show Code Structure (2 minutes)

**Backend**:
- "The backend is built with Express and Mongoose"
- Show `backend/src/server.js` (entry point)
- Show `backend/src/models/Player.js` (Mongoose schema)
- Show `backend/src/services/llmService.js` (OpenAI integration)

**Frontend**:
- "The frontend uses Vue 3 with Composition API"
- Show `frontend/src/App.vue` (main component)
- Show `frontend/src/components/PlayerList.vue` (player display)
- Show `frontend/src/services/api.js` (axios client)

---

## AI Usage Documentation

Track how AI (Claude Code, GitHub Copilot, ChatGPT, etc.) was used in development:

### AI-Generated Code

- **Initial project structure**: AI suggested backend/frontend separation
- **Mongoose schema**: AI generated Player model with validation
- **OpenAI integration**: AI provided boilerplate for LLM service
- **Vue components**: AI scaffolded PlayerList, PlayerCard, PlayerEdit components
- **Error handling**: AI suggested try-catch patterns and error responses

### AI-Assisted Debugging

- **MongoDB connection**: AI helped troubleshoot connection string format
- **CORS configuration**: AI provided correct Express middleware setup
- **Vue reactivity**: AI explained computed properties for sorting

### Prompts Used (Examples)

1. "Create a Mongoose schema for a baseball player with hits, home runs, and batting average"
2. "Write an Express route that calls OpenAI API to generate a player description"
3. "Create a Vue component that displays a sortable list of players"
4. "How do I cache API responses in MongoDB to avoid regenerating them?"

---

## Next Steps

After completing the demo:

1. **Code Review**: Walk through key files and explain architecture decisions
2. **Questions**: Be prepared to discuss:
   - Why Vue over React/Angular?
   - How would you add authentication?
   - How would you deploy this to production?
   - What would you add if you had more time?
3. **Improvements**: Mention potential enhancements:
   - Add pagination for large player lists
   - Implement search/filter functionality
   - Add unit tests for critical logic
   - Optimize LLM descriptions (batch generation)

---

## Troubleshooting Quick Reference

| Issue | Quick Fix |
|-------|-----------|
| Backend won't start | Check `.env` file exists and has all variables |
| Frontend can't fetch data | Verify `VITE_API_URL` matches backend port |
| MongoDB connection fails | Check Atlas IP whitelist and credentials |
| LLM descriptions fail | Verify `OPENAI_API_KEY` is valid and has credits |
| Sort not working | Check browser console for errors |
| Edit doesn't persist | Check backend logs for validation errors |
| External API fails | App should work with cached data - check DB has players |

---

## Resources

- **Vue 3 Docs**: https://vuejs.org/guide/introduction.html
- **Express Docs**: https://expressjs.com/en/guide/routing.html
- **Mongoose Docs**: https://mongoosejs.com/docs/guide.html
- **OpenAI API Docs**: https://platform.openai.com/docs/api-reference
- **MongoDB Atlas Setup**: https://www.mongodb.com/docs/atlas/getting-started/

---

**Ready to Demo!** Follow this guide and you'll have a working application ready to showcase in your interview.
