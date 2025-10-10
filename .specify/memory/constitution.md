<!--
Sync Impact Report
==================
Version Change: Initial → 1.0.0
Modified Principles: N/A (initial constitution)
Added Sections: Core Principles (5 principles), Technical Stack, Development Workflow, Governance
Removed Sections: N/A
Templates Requiring Updates:
  ✅ plan-template.md - Aligned with time-box and tech stack constraints
  ✅ spec-template.md - Aligned with user story approach
  ✅ tasks-template.md - Aligned with incremental delivery principles
Follow-up TODOs: None
-->

# The Dugout Constitution

## Core Principles

### I. Time-Boxed Development
This is a 1-2 hour interview project. All decisions must prioritize delivery speed over perfection. AI assistance should be leveraged extensively to accelerate development. Code must be demo-ready and walkthrough-friendly within the time constraint.

**Rationale**: Interview context demands working software over comprehensive solutions. Demonstrate capability to ship quickly and explain clearly.

### II. Fixed Technology Stack
The project MUST use:
- **Frontend**: Vue.js
- **Backend**: Node.js with Express
- **Database**: MongoDB (flexible schema fits rapid development)
- **External API**: https://api.hirefraction.com/api/test/baseball

No deviations permitted. Stack choices optimize for JavaScript full-stack consistency and rapid prototyping.

**Rationale**: Unified language (JavaScript) reduces context switching. Vue and Express have minimal boilerplate. MongoDB's schemaless approach accelerates iteration.

### III. Feature Completeness Over Polish
All four core features are mandatory:
1. Display player list with stats from API
2. Sort players by hits or home runs
3. LLM-generated player descriptions on click
4. Edit player data functionality

UI polish, error handling edge cases, and production-grade concerns are secondary. Features must work for happy-path demo scenarios.

**Rationale**: Interviewer evaluates feature implementation and code organization, not production readiness.

### IV. LLM Integration Strategy
Player descriptions MUST be generated via LLM (e.g., OpenAI API, Claude API). Cache generated descriptions in database to avoid regeneration delays during demo. API key should be environment-configurable.

**Rationale**: LLM generation can be slow; caching ensures smooth demo experience. Environment config demonstrates awareness of security practices.

### V. Code Clarity for Walkthrough
Code structure must be simple and self-explanatory for interview walkthrough:
- Clear separation: frontend (Vue components), backend (Express routes/controllers), database (models)
- Meaningful file/function names
- Brief comments for non-obvious logic
- No over-engineering: avoid abstractions not justified by scope

**Rationale**: Interviewer will review code structure and ask questions. Clarity > cleverness.

## Technical Stack

**Frontend**: Vue 3 (Composition API preferred for modern approach), Axios for HTTP requests
**Backend**: Express.js, Mongoose for MongoDB ODM
**Database**: MongoDB (local or Atlas free tier)
**LLM Provider**: OpenAI GPT-4 or Claude API (choose based on availability/cost)
**Development**: Vite for Vue dev server, nodemon for backend hot-reload

## Development Workflow

### Quick Start Commands
```bash
# Backend
cd backend
npm install
npm run dev         # Start Express server with nodemon

# Frontend
cd frontend
npm install
npm run dev         # Start Vite dev server

# Database
# MongoDB running locally on default port 27017
# OR use MongoDB Atlas connection string in .env
```

### Data Flow
1. Backend fetches baseball player data from external API on startup/refresh
2. Store player records in MongoDB
3. Frontend queries backend API for player list (sortable)
4. On player click: check DB for cached LLM description → if missing, generate & store → return to frontend
5. Edit operations: frontend PATCH request → backend updates MongoDB → respond with updated player

### Demo Preparation
- Seed database with API data before demo
- Pre-generate LLM descriptions for 3-5 players to ensure instant display
- Test sort functionality (hits ascending/descending, HRs ascending/descending)
- Verify edit flow saves and persists

## Governance

**AI Usage Documentation**: Track major AI contributions (e.g., "AI generated initial Vue component structure", "AI debugged MongoDB connection issue"). Be prepared to discuss prompts and refinements used.

**Scope Control**: Resist feature creep. If time permits after core features, acceptable additions:
- Basic error messages for failed API calls
- Loading spinners during LLM generation
- Simple styling improvements

Unacceptable scope additions:
- User authentication
- Advanced analytics
- Deployment automation
- Comprehensive testing suites

**Code Review Requirements**: Self-review checklist before demo:
- [ ] All 4 features work in happy path
- [ ] No console errors in browser
- [ ] Backend starts without crashes
- [ ] Can explain data flow for each feature
- [ ] AI contributions documented in notes

**Version**: 1.0.0 | **Ratified**: 2025-10-07 | **Last Amended**: 2025-10-07
