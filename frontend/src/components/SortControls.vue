<script setup>
import { ref } from 'vue'

const props = defineProps({
  sortBy: {
    type: String,
    required: true
  },
  sortOrder: {
    type: String,
    required: true
  },
  searchQuery: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['sort-change', 'order-toggle', 'search-update'])

const sortOptions = [
  { value: 'hits-desc', label: 'Hits (High to Low)' },
  { value: 'hits-asc', label: 'Hits (Low to High)' },
  { value: 'homeRuns-desc', label: 'Home Runs (High to Low)' },
  { value: 'homeRuns-asc', label: 'Home Runs (Low to High)' },
  { value: 'battingAverage-desc', label: 'Batting Average (High to Low)' },
  { value: 'battingAverage-asc', label: 'Batting Average (Low to High)' },
  { value: 'runs-desc', label: 'Runs (High to Low)' },
  { value: 'runs-asc', label: 'Runs (Low to High)' },
  { value: 'rbi-desc', label: 'RBI (High to Low)' },
  { value: 'rbi-asc', label: 'RBI (Low to High)' },
  { value: 'name-asc', label: 'Name (A-Z)' },
  { value: 'name-desc', label: 'Name (Z-A)' }
]

const currentSort = ref(`${props.sortBy}-${props.sortOrder}`)

const handleSortChange = (value) => {
  const [field, order] = value.split('-')
  currentSort.value = value
  emit('sort-change', field)
  if (props.sortOrder !== order) {
    emit('order-toggle')
  }
}

const handleSearchInput = (event) => {
  emit('search-update', event.target.value)
}
</script>

<template>
  <div class="sort-controls">
    <div class="search-container">
      <input
        type="text"
        class="search-input"
        :value="searchQuery"
        @input="handleSearchInput"
        placeholder="Search players by name..."
      />
    </div>
    <div class="sort-dropdown-container">
      <label for="sort-select" class="sort-label">Sort by:</label>
      <select
        id="sort-select"
        class="sort-dropdown"
        :value="currentSort"
        @change="handleSortChange($event.target.value)"
      >
        <option
          v-for="option in sortOptions"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.sort-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.search-container {
  flex: 1;
  max-width: 400px;
}

.search-input {
  width: 100%;
  padding: 10px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #1976d2;
}

.search-input::placeholder {
  color: #999;
}

.sort-dropdown-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-label {
  font-size: 0.95rem;
  font-weight: 500;
  color: #555;
  white-space: nowrap;
}

.sort-dropdown {
  padding: 10px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 500;
  color: #555;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 240px;
}

.sort-dropdown:hover {
  border-color: #1976d2;
}

.sort-dropdown:focus {
  outline: none;
  border-color: #1976d2;
  color: #1976d2;
}

@media (max-width: 768px) {
  .sort-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .search-container {
    max-width: none;
  }

  .sort-dropdown-container {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .sort-dropdown {
    width: 100%;
  }
}
</style>
