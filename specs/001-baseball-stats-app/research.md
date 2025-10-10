# Research: Baseball Player Stats Application

**Date**: 2025-10-07
**Feature**: 001-baseball-stats-app

## Research Questions

### 1. LLM API Provider Choice (OpenAI vs Claude)

**Decision**: Use OpenAI GPT-4 API

**Rationale**:
- **Simpler setup**: OpenAI has straightforward REST API with npm package `openai`
- **Cost efficiency**: GPT-4o-mini is cost-effective for short descriptions (~$0.15/1M input tokens)
- **Faster responses**: GPT-4o-mini typically responds in 1-3 seconds
- **Wider availability**: More developers have OpenAI API keys readily available
- **Interview context**: OpenAI is more commonly known, easier to explain in walkthrough

**Alternatives considered**:
- **Claude API**: More advanced reasoning, but requires separate Anthropic account setup. Slightly more complex API client initialization. Would add setup time in 1-2 hour constraint.
- **Local LLM (Ollama)**: No API costs, but requires local model download (~4GB), slower responses, and adds setup complexity for interviewer to run demo.

**Implementation approach**:
- Use `openai` npm package (v4.x)
- Model: `gpt-4o-mini` (fast, cheap, sufficient quality for player descriptions)
- Prompt template: "Generate a 2-3 sentence description of baseball player {name} with stats: {hits} hits, {homeRuns} home runs, {avg} batting average. Focus on their playing style and career highlights."
- Environment variable: `OPENAI_API_KEY`

---

### 2. Testing Strategy (Given Time Constraint)

**Decision**: Skip comprehensive test suite, use manual testing checklist

**Rationale**:
- **Time constraint**: 1-2 hours doesn't allow for test infrastructure setup + writing tests
- **Interview priority**: Interviewers evaluate working features and code structure, not test coverage
- **Demo context**: Manual testing ensures happy-path works for live demo
- **Constitution alignment**: Principle III (Feature Completeness Over Polish) - tests are polish

**Alternatives considered**:
- **Vitest unit tests**: Would add 15-20 minutes for setup + writing key tests. Benefit is demonstrating testing knowledge, but reduces implementation time.
- **E2E with Playwright**: Too time-intensive for this scope.

**Manual testing checklist** (to be created in quickstart.md):
1. Backend starts without errors
2. MongoDB connection successful
3. External API fetch works
4. Player list displays in frontend
5. Sort by hits works (both directions)
6. Sort by home runs works (both directions)
7. Click player shows detail view
8. LLM description generates and caches
9. Edit form opens and pre-populates
10. Edit saves and persists after refresh

---

### 3. MongoDB Setup (Local vs Atlas)

**Decision**: Use MongoDB Atlas free tier (cloud)

**Rationale**:
- **Zero local setup**: No MongoDB installation required for interviewer to run demo
- **Cross-platform**: Works on Mac/Windows/Linux without environment-specific config
- **Connection string**: Single `.env` variable, easier to demonstrate
- **Free tier**: 512MB storage, more than enough for 50-100 player records
- **Demo reliability**: Cloud means no "MongoDB not running" errors during interview

**Alternatives considered**:
- **Local MongoDB**: Faster queries, but requires interviewer to have MongoDB installed. Adds friction to demo setup.
- **In-memory (MongoDB Memory Server)**: Good for testing, but data doesn't persist between restarts. Bad for demo where you want to show cached LLM descriptions.

**Implementation approach**:
- Create free Atlas cluster during setup
- Connection string in `.env`: `MONGODB_URI=mongodb+srv://...`
- Mongoose connection with retry logic
- Include `.env.example` with placeholder

---

### 4. Vue 3 Composition API vs Options API

**Decision**: Use Composition API with `<script setup>`

**Rationale**:
- **Modern standard**: Composition API is Vue 3's recommended approach as of 2024
- **Less boilerplate**: `<script setup>` reduces code verbosity (no `export default`, auto-imports)
- **Better TypeScript support**: Even without TypeScript, shows awareness of modern practices
- **Interview impression**: Demonstrates up-to-date Vue knowledge
- **Logical grouping**: Related state/methods stay together, easier to explain in walkthrough

**Alternatives considered**:
- **Options API**: More familiar to Vue 2 developers, but looks outdated in 2024-2025
- **Class-based components**: Deprecated pattern, not recommended

**Example structure**:
```vue
<script setup>
import { ref, computed, onMounted } from 'vue'
import { fetchPlayers, sortPlayers } from '@/services/api'

const players = ref([])
const sortBy = ref('hits')
const sortOrder = ref('desc')

const sortedPlayers = computed(() => {
  return sortPlayers(players.value, sortBy.value, sortOrder.value)
})

onMounted(async () => {
  players.value = await fetchPlayers()
})
</script>
```

---

### 5. State Management (Pinia vs Vue Composables)

**Decision**: Use simple Vue composables (no Pinia)

**Rationale**:
- **Scope**: Single-page app with simple state (player list, selected player, sort options)
- **Complexity**: Pinia adds boilerplate that's unjustified for this scale
- **Time**: Setting up Pinia store takes 10-15 minutes
- **Constitution**: Principle V (Code Clarity) - simpler is better for walkthrough
- **Prop drilling depth**: Only 2-3 component levels, not a pain point

**Alternatives considered**:
- **Pinia**: Would demonstrate state management knowledge, but adds complexity without clear benefit for this scope
- **Provide/Inject**: Middle ground, but still unnecessary given component tree depth

**Implementation approach**:
- Pass player list as prop from App.vue → PlayerList.vue → PlayerCard.vue
- Emit events up for sort changes and player selection
- Use Vue's built-in reactivity

---

### 6. API Response Format from External Baseball API

**Research task**: Fetch actual API structure

**Decision**: Use the actual API response structure (will be documented in contracts/baseball-api.md)

**Action**: Need to make test request to https://api.hirefraction.com/api/test/baseball to see exact fields

**Expected structure** (to be confirmed):
```json
[
  {
    "name": "Player Name",
    "hits": 150,
    "homeRuns": 30,
    "battingAverage": 0.285,
    ...other fields
  }
]
```

**Implementation approach**:
- Create `baseballApi.js` service to fetch and normalize data
- Map external API fields to internal Player model schema
- Handle API errors gracefully (fallback to cached DB data)

---

### 7. Express Middleware Stack

**Decision**: Minimal middleware (cors, express.json, error handler)

**Rationale**:
- **Scope**: No authentication, rate limiting, or complex validation needed
- **Time**: Each middleware adds configuration time
- **Demo focus**: REST endpoints and database operations are the key learning points

**Middleware included**:
1. `cors()` - Allow frontend to call backend (different ports)
2. `express.json()` - Parse JSON request bodies
3. Custom error handler - Catch async errors, return JSON responses

**Alternatives considered**:
- **Morgan (logging)**: Nice to have but not essential for demo
- **Helmet (security)**: Production concern, not interview concern
- **express-validator**: Manual validation is faster to write for 2-3 endpoints

---

### 8. Error Handling Strategy

**Decision**: Basic try-catch with user-friendly messages, log errors to console

**Rationale**:
- **Time constraint**: Comprehensive error handling is time-intensive
- **Demo context**: Focus on happy path working
- **Interview value**: Shows awareness of errors without over-engineering

**Implementation approach**:
- Backend: Wrap async route handlers in try-catch, return 400/500 with message
- Frontend: Catch axios errors, display alert or toast message
- LLM failures: Display "Failed to generate description. Try again?" with retry button
- API failures: Show "Could not load players. Please refresh."

---

## Best Practices Research

### Vue 3 + Vite Setup
- Use `npm create vite@latest` for scaffold
- Select "Vue" template
- Install additional dependencies: `axios`, `vue-router` (if multi-page, likely not needed)

### Express + Mongoose Setup
- Standard Express generator or manual setup (manual faster for small scope)
- Mongoose connection: use `mongoose.connect()` with async/await
- Enable `mongoose.set('strictQuery', false)` for flexibility

### Environment Variables
- Backend: Use `dotenv` package, load in server.js entry point
- Frontend: Vite uses `import.meta.env.VITE_*` variables
- Include `.env.example` files with placeholders for both projects

### Folder Structure Best Practices
- Separate concerns: models, services, routes, controllers
- Keep components small and focused (single responsibility)
- Co-locate related files (e.g., PlayerCard.vue + PlayerCard.css if needed)

---

## Technology Version Decisions

| Technology | Version | Rationale |
|-----------|---------|-----------|
| Node.js | 18+ | LTS, stable, wide compatibility |
| Vue | 3.4+ | Latest stable, Composition API mature |
| Express | 4.x | Industry standard, stable |
| Mongoose | 8.x | Latest, good TypeScript/ESM support |
| MongoDB | 6.0+ | Atlas free tier version |
| OpenAI API | v4 (npm) | Latest SDK, better error handling |
| Vite | 5.x | Fast dev server, modern defaults |

---

## Resolved Clarifications

| Original Question | Resolution |
|-------------------|------------|
| LLM API choice (OpenAI vs Claude) | ✅ OpenAI GPT-4o-mini |
| Testing approach | ✅ Manual testing checklist, no automated tests |
| MongoDB setup | ✅ MongoDB Atlas free tier (cloud) |
| Vue API style | ✅ Composition API with `<script setup>` |
| State management | ✅ Simple composables, no Pinia |

All "NEEDS CLARIFICATION" items from plan.md Technical Context are now resolved.
