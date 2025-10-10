# Data Model: Baseball Player Stats Application

**Date**: 2025-10-07
**Feature**: 001-baseball-stats-app

## Entities

### Player

Represents a baseball player with statistics and optional LLM-generated description.

**Fields**:

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB primary key |
| `name` | String | Yes | Min 1 char, Max 100 chars | Player's full name |
| `hits` | Number | Yes | ≥ 0, Integer | Total career hits |
| `homeRuns` | Number | Yes | ≥ 0, Integer | Total career home runs |
| `battingAverage` | Number | Yes | 0.000 - 1.000, 3 decimal precision | Career batting average |
| `atBats` | Number | No | ≥ 0, Integer | Total at-bats (if provided by API) |
| `runs` | Number | No | ≥ 0, Integer | Total runs scored (if provided by API) |
| `rbi` | Number | No | ≥ 0, Integer | Runs batted in (if provided by API) |
| `llmDescription` | String | No | Max 1000 chars | AI-generated player description (cached) |
| `llmGeneratedAt` | Date | No | ISO timestamp | When description was generated |
| `externalId` | String | No | Unique | Original ID from external API (if provided) |
| `createdAt` | Date | Yes | Auto-generated | Record creation timestamp |
| `updatedAt` | Date | Yes | Auto-generated | Record last update timestamp |

**Indexes**:
- Primary: `_id` (automatic)
- `name` (for searching/sorting)
- `hits` (for sorting performance)
- `homeRuns` (for sorting performance)
- `externalId` (unique, sparse - for deduplication on API sync)

**Mongoose Schema**:
```javascript
const playerSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 100
  },
  hits: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  homeRuns: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  battingAverage: {
    type: Number,
    required: true,
    min: 0.0,
    max: 1.0
  },
  atBats: {
    type: Number,
    min: 0
  },
  runs: {
    type: Number,
    min: 0
  },
  rbi: {
    type: Number,
    min: 0
  },
  llmDescription: {
    type: String,
    maxlength: 1000
  },
  llmGeneratedAt: {
    type: Date
  },
  externalId: {
    type: String,
    unique: true,
    sparse: true
  }
}, {
  timestamps: true  // Auto-creates createdAt and updatedAt
});

// Indexes for sorting performance
playerSchema.index({ name: 1 });
playerSchema.index({ hits: -1 });
playerSchema.index({ homeRuns: -1 });
```

**Validation Rules** (beyond schema):
- When editing: `battingAverage` should be calculated as `hits / atBats` if both fields exist
- `llmDescription` should only be set when `llmGeneratedAt` is also set
- External API sync: use `externalId` to prevent duplicate imports

**State Transitions**:
1. **Created from API**: Player imported from external baseball API
   - All required fields populated from API response
   - `llmDescription` is null
   - `externalId` set for deduplication

2. **LLM Description Generated**: User clicks player for details
   - `llmDescription` populated with AI-generated text
   - `llmGeneratedAt` set to current timestamp
   - Subsequent clicks return cached description

3. **User Edited**: User modifies player stats
   - Modified fields updated
   - `updatedAt` timestamp refreshed
   - Consider: Should editing clear `llmDescription`? **Decision**: No, keep cached description to save API calls

**Relationships**: None (single entity model for MVP)

---

## Data Flow Diagrams

### 1. Initial Data Load Flow

```
[External API]
     |
     | GET /api/test/baseball
     v
[Backend: baseballApi.js]
     |
     | Fetch & transform
     v
[Backend: Player.findOneAndUpdate with upsert]
     |
     | Store/update using externalId
     v
[MongoDB: players collection]
     |
     | Backend startup complete
     v
[Frontend: GET /api/players]
     |
     | Fetch player list
     v
[Frontend: PlayerList.vue]
     |
     | Render player cards
     v
[User sees player list]
```

### 2. Sort Flow

```
[User clicks "Sort by Hits"]
     |
     v
[Frontend: SortControls.vue emits event]
     |
     v
[App.vue updates sortBy/sortOrder]
     |
     v
[Computed property re-sorts local array]
     |
     v
[PlayerList.vue re-renders]
```

*Note*: Sorting happens client-side for demo simplicity. For production, would use server-side sorting with MongoDB queries.

### 3. LLM Description Generation Flow

```
[User clicks player card]
     |
     v
[Frontend: GET /api/players/:id/description]
     |
     v
[Backend: Check player.llmDescription]
     |
     +--[Cached?]--Yes--> Return cached description
     |
     +--[Not cached?]--No--> [Call OpenAI API]
                              |
                              v
                        [Generate description]
                              |
                              v
                        [Save to player.llmDescription]
                              |
                              v
                        [Return description]
     |
     v
[Frontend: Display in PlayerDetail.vue]
```

### 4. Edit Flow

```
[User clicks "Edit" on player]
     |
     v
[Frontend: Show PlayerEdit.vue with form]
     |
     | User modifies hits/homeRuns/etc
     v
[User clicks "Save"]
     |
     v
[Frontend: PATCH /api/players/:id]
     |
     | { hits: 155, homeRuns: 32 }
     v
[Backend: Validate input]
     |
     +--[Invalid?]--> Return 400 error
     |
     +--[Valid?]----> [Player.findByIdAndUpdate]
                           |
                           v
                     [Update MongoDB]
                           |
                           v
                     [Return updated player]
     |
     v
[Frontend: Update local player object]
     |
     v
[Frontend: Show success message]
```

---

## Validation Summary

### Backend Validation (Mongoose + Custom)

**Mongoose automatic**:
- Type checking (String, Number, Date)
- Required fields
- Min/max values
- String length limits

**Custom validation** (in controller):
- `battingAverage` must be between 0 and 1
- Numeric fields can't be negative
- Name can't be empty string after trimming

### Frontend Validation (before PATCH request)

**Input constraints**:
- Number inputs: `min="0"` attribute
- Batting average: `step="0.001"` for 3-decimal precision
- Name: `required` attribute

**Pre-submit checks**:
- Check all required fields have values
- Show error message if validation fails
- Disable submit button until valid

---

## Sample Data

### Example Player Document (from API, no LLM yet)

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Mike Trout",
  "hits": 1543,
  "homeRuns": 350,
  "battingAverage": 0.299,
  "atBats": 5157,
  "runs": 982,
  "rbi": 898,
  "llmDescription": null,
  "llmGeneratedAt": null,
  "externalId": "trout-mike-001",
  "createdAt": "2025-10-07T10:00:00.000Z",
  "updatedAt": "2025-10-07T10:00:00.000Z"
}
```

### Example Player Document (with LLM description cached)

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Mike Trout",
  "hits": 1543,
  "homeRuns": 350,
  "battingAverage": 0.299,
  "atBats": 5157,
  "runs": 982,
  "rbi": 898,
  "llmDescription": "Mike Trout is widely regarded as one of the best all-around players in baseball, combining exceptional power with a high batting average. With 350 career home runs and a .299 batting average, he demonstrates rare consistency at the plate. His ability to get on base and drive in runs makes him a cornerstone player for any lineup.",
  "llmGeneratedAt": "2025-10-07T10:15:30.000Z",
  "externalId": "trout-mike-001",
  "createdAt": "2025-10-07T10:00:00.000Z",
  "updatedAt": "2025-10-07T10:15:30.000Z"
}
```

### Example Player Document (after user edit)

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Mike Trout",
  "hits": 1550,         // User edited: 1543 → 1550
  "homeRuns": 352,      // User edited: 350 → 352
  "battingAverage": 0.300,  // User edited: 0.299 → 0.300
  "atBats": 5167,       // User edited: 5157 → 5167
  "runs": 985,
  "rbi": 902,
  "llmDescription": "Mike Trout is widely regarded as one of the best all-around players in baseball, combining exceptional power with a high batting average. With 350 career home runs and a .299 batting average, he demonstrates rare consistency at the plate. His ability to get on base and drive in runs makes him a cornerstone player for any lineup.",
  "llmGeneratedAt": "2025-10-07T10:15:30.000Z",
  "externalId": "trout-mike-001",
  "createdAt": "2025-10-07T10:00:00.000Z",
  "updatedAt": "2025-10-07T10:30:45.000Z"  // Updated after edit
}
```

*Note*: LLM description references old stats (350 HR, .299 avg) but is not regenerated to save API costs. For production, could add logic to regenerate if stats change significantly.

---

## Database Sizing Estimates

**Per-player storage**:
- Base fields: ~100 bytes
- LLM description (average): ~300 bytes
- Indexes overhead: ~50 bytes
- **Total**: ~450 bytes per player

**Expected dataset**:
- Players: ~50-100
- Total storage: ~22KB - 45KB
- MongoDB Atlas free tier: 512MB (more than sufficient)

**Query performance**:
- With indexes on `hits` and `homeRuns`, sort queries will be fast (<10ms) even at 1000+ players
- Current scale: Sort happens client-side anyway for simplicity
