import axios from 'axios';
import Player from '../models/Player.js';

const BASEBALL_API_URL = process.env.BASEBALL_API_URL || 'https://api.hirefraction.com/api/test/baseball';
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

/**
 * Fetch players from external baseball API with retry logic
 */
export async function fetchPlayers(retries = MAX_RETRIES) {
  try {
    const response = await axios.get(BASEBALL_API_URL, {
      timeout: 10000
    });
    return response.data;
  } catch (error) {
    if (retries > 0) {
      console.log(`Failed to fetch players, retrying... (${MAX_RETRIES - retries + 1}/${MAX_RETRIES})`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return fetchPlayers(retries - 1);
    }
    throw new Error(`Failed to fetch from baseball API after ${MAX_RETRIES} attempts: ${error.message}`);
  }
}

/**
 * Safely convert value to number, handling invalid values
 */
function toNumber(value, defaultValue = 0) {
  if (value === null || value === undefined || value === '' || value === '--') {
    return defaultValue;
  }
  const num = Number(value);
  return isNaN(num) ? defaultValue : num;
}

/**
 * Map external API player data to internal schema
 */
function mapExternalPlayer(externalPlayer) {
  const playerName = externalPlayer['Player name'] || externalPlayer.name || externalPlayer.player_name;
  const hits = toNumber(externalPlayer.Hits);
  const homeRuns = toNumber(externalPlayer['home run']);
  const games = toNumber(externalPlayer.Games);

  return {
    name: playerName,
    position: externalPlayer.position,
    games: games,
    atBats: toNumber(externalPlayer['At-bat']),
    runs: toNumber(externalPlayer.Runs),
    hits: hits,
    doubles: toNumber(externalPlayer['Double (2B)']),
    triples: toNumber(externalPlayer['third baseman']),
    homeRuns: homeRuns,
    rbi: toNumber(externalPlayer['run batted in']),
    walks: toNumber(externalPlayer['a walk']),
    strikeouts: toNumber(externalPlayer.Strikeouts),
    stolenBases: toNumber(externalPlayer['stolen base']),
    caughtStealing: toNumber(externalPlayer['Caught stealing']),
    battingAverage: toNumber(externalPlayer.AVG),
    onBasePercentage: toNumber(externalPlayer['On-base Percentage']),
    sluggingPercentage: toNumber(externalPlayer['Slugging Percentage']),
    onBasePlusSlugging: toNumber(externalPlayer['On-base Plus Slugging']),
    externalId: createExternalId(playerName, hits, homeRuns, games)
  };
}

/**
 * Create consistent external ID from player data
 * Uses name + key stats to ensure uniqueness for players with same name
 */
function createExternalId(name, hits, homeRuns, games) {
  if (!name) {
    return 'unknown-player-' + Date.now();
  }
  const namePart = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  const statsPart = `${hits || 0}-${homeRuns || 0}-${games || 0}`;
  return `${namePart}-${statsPart}`;
}

/**
 * Sync players from external API to MongoDB (only adds new players, preserves existing)
 */
export async function syncPlayersFromAPI() {
  try {
    console.log('🔄 Syncing players from external API...');
    const externalPlayers = await fetchPlayers();

    if (!Array.isArray(externalPlayers) || externalPlayers.length === 0) {
      console.log('⚠️  No players returned from API');
      return { synced: 0, created: 0, skipped: 0 };
    }

    let created = 0;
    let skipped = 0;
    let failed = 0;
    const failedPlayers = [];

    for (const externalPlayer of externalPlayers) {
      try {
        const playerData = mapExternalPlayer(externalPlayer);

        // Check if player already exists
        const existingPlayer = await Player.findOne({ externalId: playerData.externalId });

        if (existingPlayer) {
          // Skip existing players to preserve user edits
          skipped++;
        } else {
          // Only create new players
          await Player.create(playerData);
          created++;
        }
      } catch (error) {
        const playerName = externalPlayer['Player name'] || externalPlayer.name || externalPlayer.player_name || 'undefined';
        failed++;
        failedPlayers.push({ name: playerName, error: error.message, data: externalPlayer });
        console.error(`❌ Error syncing player ${playerName}:`, error.message);
      }
    }

    if (failed > 0) {
      console.log(`\n⚠️  Failed to sync ${failed} players:`);
      failedPlayers.forEach(fp => {
        console.log(`   - ${fp.name}: ${fp.error}`);
        console.log(`     Data:`, JSON.stringify(fp.data, null, 2));
      });
    }

    const total = created + skipped;
    console.log(`✅ Synced ${total} players (${created} new, ${skipped} existing preserved, ${failed} failed)`);

    return { synced: total, created, skipped, failed, failedPlayers };
  } catch (error) {
    console.error('❌ Failed to sync players:', error.message);
    throw error;
  }
}
