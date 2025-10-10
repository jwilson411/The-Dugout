import axios from 'axios';

const BASEBALL_API_URL = 'https://api.hirefraction.com/api/test/baseball';

async function findDuplicateNames() {
  try {
    const response = await axios.get(BASEBALL_API_URL);
    const players = response.data;

    // Group by name
    const nameMap = new Map();

    players.forEach((player, index) => {
      const name = player['Player name'];
      if (!nameMap.has(name)) {
        nameMap.set(name, []);
      }
      nameMap.get(name).push({ index, player });
    });

    // Find duplicates
    const duplicates = [];
    nameMap.forEach((records, name) => {
      if (records.length > 1) {
        duplicates.push({ name, records });
      }
    });

    if (duplicates.length === 0) {
      console.log('No duplicate names found');
      return;
    }

    console.log(`Found ${duplicates.length} name(s) with duplicates:\n`);

    duplicates.forEach(({ name, records }) => {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`Player Name: ${name} (${records.length} records)`);
      console.log('='.repeat(60));

      records.forEach(({ index, player }) => {
        console.log(`\nRecord #${index + 1}:`);
        console.log(JSON.stringify(player, null, 2));
      });
    });

  } catch (error) {
    console.error('Error:', error.message);
  }
}

findDuplicateNames();



// Duplicates
// D Evans - Two different players (3B vs RF) with different career stats
// D Murphy - Two different players (both CF) with different career stats
// These are clearly different players with the same name. Using hits-homeRuns-games to differentiate them is the correct approach:
// D Evans #1: d-evans-2223-414-2687
// D Evans #2: d-evans-2446-385-2606
// D Murphy #1: d-murphy-2111-398-2180
// D Murphy #2: d-murphy-1069-166-1360
// The fix is correct.
