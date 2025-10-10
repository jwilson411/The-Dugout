# External Baseball API Documentation

**API Endpoint**: https://api.hirefraction.com/api/test/baseball

## Overview

This is the external API provided for the interview exercise. It returns a list of baseball players with their statistics. The backend service will fetch from this API on startup/sync and store the data in MongoDB.

## Endpoint Details

### GET /api/test/baseball

**Description**: Fetches all baseball players with statistics

**Method**: GET

**URL**: `https://api.hirefraction.com/api/test/baseball`

**Authentication**: None required

**Request Headers**: None required

**Query Parameters**: None

## Response Format

### Success Response (200 OK)

**Content-Type**: `application/json`

**Expected Structure** (based on typical baseball API patterns):

```json
[
  {
    "name": "Mike Trout",
    "hits": 1543,
    "homeRuns": 350,
    "battingAverage": 0.299,
    "atBats": 5157,
    "runs": 982,
    "rbi": 898,
    ...additional fields may be present
  },
  {
    "name": "Aaron Judge",
    "hits": 892,
    "homeRuns": 258,
    "battingAverage": 0.273,
    "atBats": 3267,
    "runs": 612,
    "rbi": 645,
    ...additional fields may be present
  }
]
```

**Note**: The exact field names and structure should be confirmed during implementation by making a test request. This documentation will be updated accordingly.

### Expected Fields

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| `name` | string | Player's full name | Yes |
| `hits` | number | Total career hits | Yes |
| `homeRuns` | number | Total career home runs | Yes |
| `battingAverage` | number | Career batting average (0.000 - 1.000) | Yes |
| `atBats` | number | Total at-bats | Likely |
| `runs` | number | Total runs scored | Likely |
| `rbi` | number | Runs batted in | Likely |
| Other fields | various | May include additional stats | Unknown |

### Error Responses

**404 Not Found**:
```json
{
  "error": "Not found"
}
```

**500 Internal Server Error**:
```json
{
  "error": "Server error"
}
```

**503 Service Unavailable**:
```json
{
  "error": "Service temporarily unavailable"
}
```

## Integration Strategy

### Data Sync Flow

1. **Initial Sync** (on backend startup):
   - Fetch all players from external API
   - For each player, use `name` as a unique identifier (or create hash)
   - Use Mongoose `findOneAndUpdate` with `upsert: true` to avoid duplicates
   - Store `externalId` field for future reference

2. **Manual Sync** (via `/api/sync` endpoint):
   - Frontend can trigger re-sync with button (optional feature)
   - Same upsert logic to update existing players

3. **Error Handling**:
   - If external API fails: log error, fallback to cached DB data
   - If external API returns unexpected format: log warning, skip malformed records
   - Retry logic: 3 attempts with exponential backoff

### Field Mapping

Map external API response to internal Player model:

```javascript
// Example mapping (adjust based on actual API response)
function mapExternalToPlayer(externalPlayer) {
  return {
    name: externalPlayer.name,
    hits: externalPlayer.hits || 0,
    homeRuns: externalPlayer.homeRuns || externalPlayer.home_runs || 0,
    battingAverage: externalPlayer.battingAverage || externalPlayer.avg || 0,
    atBats: externalPlayer.atBats || externalPlayer.at_bats,
    runs: externalPlayer.runs,
    rbi: externalPlayer.rbi,
    externalId: createExternalId(externalPlayer.name)
  };
}

function createExternalId(name) {
  // Create consistent ID from name for deduplication
  return name.toLowerCase().replace(/\s+/g, '-');
}
```

### Caching Strategy

- **Database as cache**: MongoDB stores all players fetched from API
- **Sync frequency**: Manual only (no automatic background sync for MVP)
- **Stale data**: Acceptable for demo context
- **Fallback**: If API is down, app continues working with cached data

## Testing

### Manual Test Command

```bash
curl https://api.hirefraction.com/api/test/baseball
```

### Expected Behavior

- Returns array of player objects
- Each player has at minimum: name, hits, homeRuns, battingAverage
- Array length: ~50-100 players (estimated)

### Error Scenarios to Test

1. **API unreachable**: Disconnect internet → backend should handle gracefully
2. **Timeout**: Set short timeout (2s) → should retry or fallback
3. **Malformed response**: Mock invalid JSON → should skip bad records
4. **Empty array**: Mock `[]` response → should handle without crashing

## Implementation Checklist

- [ ] Create `baseballApi.js` service in `backend/src/services/`
- [ ] Implement `fetchPlayers()` function with axios
- [ ] Add retry logic with exponential backoff
- [ ] Map external fields to internal Player schema
- [ ] Implement upsert logic in Player model or service
- [ ] Call sync on server startup (in `server.js`)
- [ ] Add `/api/sync` endpoint for manual sync (optional)
- [ ] Test with actual API to confirm field names
- [ ] Update this documentation with actual response structure

## Notes

- This is a read-only integration (we never POST/PUT/DELETE to external API)
- External API is assumed to be static during interview demo
- No authentication/API keys required (public endpoint)
- CORS should not be an issue (server-to-server request)
