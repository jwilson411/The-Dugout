# Tasks: Baseball Player Stats Application

**Input**: Design documents from `/specs/001-baseball-stats-app/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: No automated tests - using manual testing checklist per constitution time constraints

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions
- **Web app**: `backend/src/`, `frontend/src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 [P] Create backend directory structure (backend/src/models/, backend/src/services/, backend/src/routes/, backend/src/controllers/)
- [X] T002 [P] Create frontend directory structure (frontend/src/components/, frontend/src/services/)
- [X] T003 [P] Initialize backend npm project in backend/ with package.json (type: "module")
- [X] T004 [P] Initialize frontend Vite project in frontend/ using `npm create vite@latest`
- [X] T005 [P] Install backend dependencies: express, mongoose, cors, dotenv, axios, openai, nodemon (dev)
- [X] T006 [P] Install frontend dependencies: axios
- [X] T007 [P] Create backend/.env.example with MONGODB_URI, OPENAI_API_KEY, PORT, BASEBALL_API_URL
- [X] T008 [P] Create frontend/.env.example with VITE_API_URL
- [X] T009 [P] Add .env to .gitignore in both backend and frontend
- [X] T010 [P] Configure package.json scripts: backend "dev": "nodemon src/server.js", frontend "dev": "vite"

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T011 Create Player Mongoose model in backend/src/models/Player.js with schema (name, hits, homeRuns, battingAverage, atBats, runs, rbi, llmDescription, llmGeneratedAt, externalId, timestamps)
- [X] T012 Add indexes to Player model (name, hits descending, homeRuns descending, externalId unique sparse)
- [X] T013 Create MongoDB connection logic in backend/src/server.js using mongoose.connect() with retry logic
- [X] T014 [P] Create external baseball API client in backend/src/services/baseballApi.js (fetchPlayers function with axios, retry logic, field mapping)
- [X] T015 [P] Create OpenAI LLM service in backend/src/services/llmService.js (generatePlayerDescription function using gpt-4o-mini)
- [X] T016 Create player sync function in backend/src/services/baseballApi.js (syncPlayersFromAPI with upsert logic using externalId)
- [X] T017 Create Express app setup in backend/src/server.js (cors middleware, express.json middleware, error handler)
- [X] T018 Call syncPlayersFromAPI on server startup in backend/src/server.js to populate database
- [X] T019 [P] Create frontend API client in frontend/src/services/api.js (axios instance with base URL from env)
- [X] T020 Setup main Vue app structure in frontend/src/App.vue with router-view or component container

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - View Player List with Stats (Priority: P1) 🎯 MVP

**Goal**: Display all baseball players with their statistics from the database

**Independent Test**: Load application → verify player list displays with name, hits, home runs, batting average

### Implementation for User Story 1

- [ ] T021 [US1] Create GET /api/players route in backend/src/routes/players.js
- [ ] T022 [US1] Create getPlayers controller in backend/src/controllers/playerController.js (fetch all players from MongoDB, return JSON)
- [ ] T023 [US1] Mount players router in backend/src/server.js at /api/players
- [ ] T024 [P] [US1] Create PlayerCard.vue component in frontend/src/components/PlayerCard.vue (display single player: name, hits, homeRuns, battingAverage)
- [ ] T025 [P] [US1] Create PlayerList.vue component in frontend/src/components/PlayerList.vue (render list of PlayerCard components)
- [ ] T026 [US1] Add fetchPlayers API call in frontend/src/services/api.js (GET /api/players)
- [ ] T027 [US1] Integrate PlayerList.vue in frontend/src/App.vue (fetch players on mount, pass to PlayerList)
- [ ] T028 [US1] Add basic CSS styling to PlayerCard and PlayerList for readability

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Sort Players by Statistics (Priority: P1)

**Goal**: Allow users to sort the player list by hits or home runs in ascending/descending order

**Independent Test**: Click "Sort by Hits" → list reorders; click "Sort by Home Runs" → list reorders; toggle direction → list reverses

### Implementation for User Story 2

- [ ] T029 [P] [US2] Create SortControls.vue component in frontend/src/components/SortControls.vue (buttons: Sort by Hits, Sort by Home Runs, toggle order)
- [ ] T030 [US2] Add sort state (sortBy, sortOrder) to frontend/src/App.vue using ref()
- [ ] T031 [US2] Create computed property in frontend/src/App.vue to sort players array based on sortBy/sortOrder
- [ ] T032 [US2] Connect SortControls.vue events to App.vue sort state updates (emit events for sort changes)
- [ ] T033 [US2] Pass sorted players from App.vue to PlayerList.vue
- [ ] T034 [US2] Add visual indicators in SortControls.vue to show active sort (highlighted button, arrow icon)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - View LLM-Generated Player Descriptions (Priority: P1)

**Goal**: Display AI-generated description when user clicks on a player, with caching to avoid regeneration

**Independent Test**: Click player → description appears; click same player again → description loads instantly (cached)

### Implementation for User Story 3

- [ ] T035 [US3] Create GET /api/players/:id/description route in backend/src/routes/players.js
- [ ] T036 [US3] Create getPlayerDescription controller in backend/src/controllers/playerController.js (check cache, call LLM if needed, save to DB, return description)
- [ ] T037 [P] [US3] Create PlayerDetail.vue component in frontend/src/components/PlayerDetail.vue (side panel showing player name, stats, and LLM description with loading state)
- [ ] T038 [US3] Add fetchPlayerDescription API call in frontend/src/services/api.js (GET /api/players/:id/description)
- [ ] T039 [US3] Add click handler to PlayerCard.vue to emit "player-clicked" event with player ID
- [ ] T040 [US3] Handle player-clicked event in App.vue (fetch description, open PlayerDetail side panel)
- [ ] T041 [US3] Add loading spinner to PlayerDetail.vue while description generates
- [ ] T042 [US3] Add close button to PlayerDetail.vue side panel to return to player list
- [ ] T043 [US3] Add error handling for LLM API failures (display error message with retry button)

**Checkpoint**: At this point, User Stories 1, 2, AND 3 should all work independently

---

## Phase 6: User Story 4 - Edit Player Data (Priority: P2)

**Goal**: Allow users to edit player statistics and persist changes to the database

**Independent Test**: Click "Edit" on player → form opens; modify hits/HRs → save → changes persist after refresh

### Implementation for User Story 4

- [ ] T044 [US4] Create PATCH /api/players/:id route in backend/src/routes/players.js
- [ ] T045 [US4] Create updatePlayer controller in backend/src/controllers/playerController.js (validate input, update MongoDB, return updated player)
- [ ] T046 [P] [US4] Create PlayerEdit.vue component in frontend/src/components/PlayerEdit.vue (form with inputs for name, hits, homeRuns, battingAverage, atBats, runs, rbi)
- [ ] T047 [US4] Add validation to PlayerEdit.vue (no negative numbers, required fields, batting average 0-1)
- [ ] T048 [US4] Add updatePlayer API call in frontend/src/services/api.js (PATCH /api/players/:id)
- [ ] T049 [US4] Add "Edit" button to PlayerCard.vue that opens PlayerEdit form
- [ ] T050 [US4] Add "Edit" button to PlayerDetail.vue side panel that opens PlayerEdit form
- [ ] T051 [US4] Handle form submit in PlayerEdit.vue (call API, update local player object, close form)
- [ ] T052 [US4] Add "Cancel" button to PlayerEdit.vue to close without saving
- [ ] T053 [US4] Display success message after successful edit
- [ ] T054 [US4] Add backend validation in updatePlayer controller (check for negative values, validate battingAverage range)

**Checkpoint**: All user stories should now be independently functional

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T055 [P] Add error handling for backend MongoDB connection failures (display message, retry logic)
- [ ] T056 [P] Add error handling for frontend API failures (display toast/alert messages)
- [ ] T057 [P] Add CORS configuration in backend/src/server.js to allow frontend origin
- [ ] T058 [P] Create .env files for backend and frontend based on .env.example templates
- [ ] T059 [P] Test MongoDB Atlas connection with real credentials
- [ ] T060 [P] Test OpenAI API integration with real API key
- [ ] T061 [P] Test external baseball API fetch (verify field mapping)
- [ ] T062 [P] Pre-generate LLM descriptions for 3-5 players for demo (click each player once)
- [ ] T063 [P] Test sort functionality with both hits and homeRuns in both directions
- [ ] T064 [P] Test edit flow end-to-end (edit → save → refresh → verify persistence)
- [ ] T065 [P] Clear browser console errors before demo
- [ ] T066 [P] Add loading states for initial player list fetch
- [ ] T067 [P] Add basic responsive CSS for PlayerList and PlayerCard
- [ ] T068 [P] Add README.md in project root with setup instructions (point to quickstart.md)
- [ ] T069 Test full application flow following manual testing checklist in quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - US1, US2, US3, US4 can proceed in priority order or in parallel (if staffed)
  - Recommended: Sequential (US1 → US2 → US3 → US4) for 1-2 hour time constraint
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Requires US1 PlayerList component but can be built in parallel
- **User Story 3 (P1)**: Can start after Foundational (Phase 2) - Requires US1 PlayerCard click handler but largely independent
- **User Story 4 (P2)**: Can start after Foundational (Phase 2) - Can integrate with US3 PlayerDetail or work standalone

### Within Each User Story

- Models before services (T011 before T014-T016)
- Services before controllers (T014-T015 before T022, T036, T045)
- Backend routes before frontend API calls (T021 before T026)
- Core components before integration (T024-T025 before T027)
- Base functionality before enhancements (T029-T033 before T034)

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T001-T010)
- Foundational services marked [P] can run in parallel (T014, T015, T019)
- User Story 1 components marked [P] can run in parallel (T024, T025)
- User Story 2 components start [P] can run in parallel (T029)
- User Story 3 components marked [P] can run in parallel (T037)
- User Story 4 components marked [P] can run in parallel (T046)
- All Polish tasks marked [P] can run in parallel (T055-T069)

**Note**: Given 1-2 hour time constraint, parallelization is less relevant - focus on sequential execution in priority order.

---

## Parallel Example: User Story 1

```bash
# These tasks can start together:
Task T024: Create PlayerCard.vue component
Task T025: Create PlayerList.vue component

# After backend route is ready (T021-T023):
Task T026: Add fetchPlayers API call
Task T027: Integrate PlayerList.vue in App.vue
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T010)
2. Complete Phase 2: Foundational (T011-T020) - CRITICAL BLOCKER
3. Complete Phase 3: User Story 1 (T021-T028)
4. **STOP and VALIDATE**: Test User Story 1 independently
   - Backend starts without errors
   - MongoDB connection successful
   - External API sync completes
   - Players display in frontend
5. Deploy/demo if needed (US1 is minimal viable demo)

### Incremental Delivery (Recommended for Interview)

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 (T021-T028) → Test independently → Working player list ✅
3. Add User Story 2 (T029-T034) → Test independently → Sorting works ✅
4. Add User Story 3 (T035-T043) → Test independently → LLM descriptions work ✅
5. Add User Story 4 (T044-T053) → Test independently → Edit capability works ✅
6. Complete Polish (T054-T068) → Final testing and demo prep
7. Each addition builds on previous without breaking earlier stories

### Time-Boxed Strategy (1-2 hours)

**Hour 1** (Core MVP):
- T001-T020: Setup + Foundation (20-25 mins)
- T021-T028: User Story 1 (15-20 mins)
- T029-T034: User Story 2 (10-15 mins)

**Hour 2** (Differentiation):
- T035-T043: User Story 3 - LLM integration (20-25 mins)
- T044-T054: User Story 4 - Edit capability (15-20 mins)
- T055-T069: Polish & demo prep (10-15 mins)

**Flexibility**: If running low on time, US4 (edit) can be skipped as it's P2. US1-US3 demonstrate all core requirements.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- No automated tests per constitution time constraints - use manual checklist in quickstart.md
- Commit after completing each user story phase for git history
- Stop at any checkpoint to validate story independently before continuing
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence

---

## Task Totals by Phase

- **Phase 1 (Setup)**: 10 tasks (T001-T010)
- **Phase 2 (Foundational)**: 10 tasks (T011-T020)
- **Phase 3 (User Story 1 - P1)**: 8 tasks (T021-T028)
- **Phase 4 (User Story 2 - P1)**: 6 tasks (T029-T034)
- **Phase 5 (User Story 3 - P1)**: 9 tasks (T035-T043)
- **Phase 6 (User Story 4 - P2)**: 11 tasks (T044-T054)
- **Phase 7 (Polish)**: 15 tasks (T055-T069)

**Total**: 69 tasks

**By User Story**:
- US1 (View Player List): 8 tasks
- US2 (Sort Players): 6 tasks
- US3 (LLM Descriptions): 9 tasks
- US4 (Edit Player Data): 11 tasks
- Setup/Foundation: 20 tasks
- Polish: 15 tasks

**Parallel Opportunities**: 24 tasks marked [P] can run in parallel if team capacity allows

**Suggested MVP**: US1 only (18 tasks: T001-T020 + T021-T028) = minimal working demo
**Recommended Demo**: US1-US3 (43 tasks: T001-T043) = all core features except edit
**Full Feature Set**: All 69 tasks = complete application with all 4 user stories
