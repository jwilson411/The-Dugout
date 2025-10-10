<script setup>
import { ref, computed, onMounted } from 'vue'
import PlayerList from './components/PlayerList.vue'
import SortControls from './components/SortControls.vue'
import PlayerDetail from './components/PlayerDetail.vue'
import PlayerEdit from './components/PlayerEdit.vue'
import { fetchPlayers, fetchPlayerDescription, updatePlayer } from './services/api.js'

const players = ref([])
const loading = ref(true)
const error = ref(null)
const sortBy = ref('hits')
const sortOrder = ref('desc')
const searchQuery = ref('')

// Player detail state
const selectedPlayer = ref(null)
const playerDescription = ref('')
const descriptionLoading = ref(false)
const descriptionError = ref(null)

// Player edit state
const editingPlayer = ref(null)

const filteredAndSortedPlayers = computed(() => {
  // Filter by search query
  let filtered = players.value
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase().trim()
    filtered = players.value.filter(player =>
      player.name.toLowerCase().includes(query)
    )
  }

  // Sort the filtered results
  const sorted = [...filtered].sort((a, b) => {
    const aValue = a[sortBy.value]
    const bValue = b[sortBy.value]

    // Handle string sorting (for name)
    if (typeof aValue === 'string') {
      if (sortOrder.value === 'desc') {
        return bValue.localeCompare(aValue)
      } else {
        return aValue.localeCompare(bValue)
      }
    }

    // Handle numeric sorting
    if (sortOrder.value === 'desc') {
      return bValue - aValue
    } else {
      return aValue - bValue
    }
  })
  return sorted
})

onMounted(async () => {
  try {
    const data = await fetchPlayers(sortBy.value, sortOrder.value)
    players.value = data
  } catch (err) {
    console.error('Failed to fetch players:', err)
    error.value = 'Failed to load players. Please try again later.'
  } finally {
    loading.value = false
  }
})

function handleSortChange(newSortBy) {
  sortBy.value = newSortBy
}

function handleOrderToggle() {
  sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
}

function handleSearchUpdate(query) {
  searchQuery.value = query
}

async function handlePlayerClicked(playerId) {
  const player = players.value.find(p => p._id === playerId)
  if (!player) return

  selectedPlayer.value = player
  playerDescription.value = ''
  descriptionError.value = null
  descriptionLoading.value = true

  try {
    const response = await fetchPlayerDescription(playerId)
    playerDescription.value = response.description
  } catch (err) {
    console.error('Failed to fetch player description:', err)
    descriptionError.value = 'Failed to load player analysis. Please try again.'
  } finally {
    descriptionLoading.value = false
  }
}

function handleCloseDetail() {
  selectedPlayer.value = null
  playerDescription.value = ''
  descriptionError.value = null
}

async function handleRetryDescription() {
  if (!selectedPlayer.value) return

  descriptionError.value = null
  descriptionLoading.value = true

  try {
    const response = await fetchPlayerDescription(selectedPlayer.value._id)
    playerDescription.value = response.description
  } catch (err) {
    console.error('Failed to fetch player description:', err)
    descriptionError.value = 'Failed to load player analysis. Please try again.'
  } finally {
    descriptionLoading.value = false
  }
}

function handleEditClicked(player) {
  editingPlayer.value = player
}

function handleCloseEdit() {
  editingPlayer.value = null
}

async function handleSaveEdit(formData) {
  if (!editingPlayer.value) return

  try {
    const updatedPlayer = await updatePlayer(editingPlayer.value._id, formData)

    // Update player in local array
    const index = players.value.findIndex(p => p._id === updatedPlayer._id)
    if (index !== -1) {
      players.value[index] = updatedPlayer
    }

    // Update selected player if it's the same one
    if (selectedPlayer.value && selectedPlayer.value._id === updatedPlayer._id) {
      selectedPlayer.value = updatedPlayer
    }

    // Close edit modal
    editingPlayer.value = null
  } catch (err) {
    console.error('Failed to update player:', err)
    alert('Failed to save changes. Please try again.')
    throw err
  }
}
</script>

<template>
  <div id="app">
    <header>
      <h1>⚾ The Dugout</h1>
    </header>
    <main>
      <div v-if="loading" class="loading">
        Loading players...
      </div>
      <div v-else-if="error" class="error">
        {{ error }}
      </div>
      <div v-else>
        <SortControls
          :sort-by="sortBy"
          :sort-order="sortOrder"
          :search-query="searchQuery"
          @sort-change="handleSortChange"
          @order-toggle="handleOrderToggle"
          @search-update="handleSearchUpdate"
        />
        <PlayerList
          :players="filteredAndSortedPlayers"
          @player-clicked="handlePlayerClicked"
          @edit-clicked="handleEditClicked"
        />
        <PlayerDetail
          v-if="selectedPlayer"
          :player="selectedPlayer"
          :description="playerDescription"
          :loading="descriptionLoading"
          :error="descriptionError"
          @close="handleCloseDetail"
          @retry="handleRetryDescription"
          @edit="handleEditClicked"
        />
        <PlayerEdit
          v-if="editingPlayer"
          :player="editingPlayer"
          @close="handleCloseEdit"
          @save="handleSaveEdit"
        />
      </div>
    </main>
  </div>
</template>

<style>
#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

header {
  text-align: center;
  margin-bottom: 30px;
}

h1 {
  color: #2c3e50;
  font-size: 2.5rem;
  margin: 0;
}

main {
  min-height: 400px;
}

.loading, .error {
  text-align: center;
  padding: 40px;
  font-size: 1.2rem;
}

.error {
  color: #d32f2f;
}
</style>
