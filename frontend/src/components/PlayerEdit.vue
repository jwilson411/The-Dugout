<script setup>
import { ref, reactive } from 'vue'

const props = defineProps({
  player: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'save'])

const formData = reactive({
  name: props.player.name,
  hits: props.player.hits,
  homeRuns: props.player.homeRuns,
  battingAverage: props.player.battingAverage,
  atBats: props.player.atBats || 0,
  runs: props.player.runs || 0,
  rbi: props.player.rbi || 0
})

const errors = reactive({
  name: '',
  hits: '',
  homeRuns: '',
  battingAverage: '',
  atBats: '',
  runs: '',
  rbi: ''
})

const saving = ref(false)

function validateForm() {
  let isValid = true

  // Reset errors
  Object.keys(errors).forEach(key => errors[key] = '')

  // Name validation
  if (!formData.name || formData.name.trim().length === 0) {
    errors.name = 'Name is required'
    isValid = false
  } else if (formData.name.length > 100) {
    errors.name = 'Name must be 100 characters or less'
    isValid = false
  }

  // Hits validation
  if (formData.hits < 0) {
    errors.hits = 'Hits must be non-negative'
    isValid = false
  }

  // Home Runs validation
  if (formData.homeRuns < 0) {
    errors.homeRuns = 'Home Runs must be non-negative'
    isValid = false
  }

  // Batting Average validation
  if (formData.battingAverage < 0 || formData.battingAverage > 1) {
    errors.battingAverage = 'Batting Average must be between 0.0 and 1.0'
    isValid = false
  }

  // At Bats validation
  if (formData.atBats < 0) {
    errors.atBats = 'At Bats must be non-negative'
    isValid = false
  }

  // Runs validation
  if (formData.runs < 0) {
    errors.runs = 'Runs must be non-negative'
    isValid = false
  }

  // RBI validation
  if (formData.rbi < 0) {
    errors.rbi = 'RBI must be non-negative'
    isValid = false
  }

  return isValid
}

async function handleSubmit() {
  if (!validateForm()) {
    return
  }

  saving.value = true
  try {
    await emit('save', formData)
  } finally {
    saving.value = false
  }
}

function handleCancel() {
  emit('close')
}
</script>

<template>
  <div class="player-edit-overlay" @click.self="handleCancel">
    <div class="player-edit-modal">
      <div class="modal-header">
        <h2>Edit Player</h2>
        <button class="close-btn" @click="handleCancel" :disabled="saving">
          ✕
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="edit-form">
        <div class="form-group">
          <label for="name">Name *</label>
          <input
            id="name"
            v-model="formData.name"
            type="text"
            :disabled="saving"
            :class="{ error: errors.name }"
          />
          <span v-if="errors.name" class="error-message">{{ errors.name }}</span>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="hits">Hits *</label>
            <input
              id="hits"
              v-model.number="formData.hits"
              type="number"
              min="0"
              :disabled="saving"
              :class="{ error: errors.hits }"
            />
            <span v-if="errors.hits" class="error-message">{{ errors.hits }}</span>
          </div>

          <div class="form-group">
            <label for="homeRuns">Home Runs *</label>
            <input
              id="homeRuns"
              v-model.number="formData.homeRuns"
              type="number"
              min="0"
              :disabled="saving"
              :class="{ error: errors.homeRuns }"
            />
            <span v-if="errors.homeRuns" class="error-message">{{ errors.homeRuns }}</span>
          </div>
        </div>

        <div class="form-group">
          <label for="battingAverage">Batting Average *</label>
          <input
            id="battingAverage"
            v-model.number="formData.battingAverage"
            type="number"
            step="0.001"
            min="0"
            max="1"
            :disabled="saving"
            :class="{ error: errors.battingAverage }"
          />
          <span v-if="errors.battingAverage" class="error-message">{{ errors.battingAverage }}</span>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="atBats">At Bats</label>
            <input
              id="atBats"
              v-model.number="formData.atBats"
              type="number"
              min="0"
              :disabled="saving"
              :class="{ error: errors.atBats }"
            />
            <span v-if="errors.atBats" class="error-message">{{ errors.atBats }}</span>
          </div>

          <div class="form-group">
            <label for="runs">Runs</label>
            <input
              id="runs"
              v-model.number="formData.runs"
              type="number"
              min="0"
              :disabled="saving"
              :class="{ error: errors.runs }"
            />
            <span v-if="errors.runs" class="error-message">{{ errors.runs }}</span>
          </div>

          <div class="form-group">
            <label for="rbi">RBI</label>
            <input
              id="rbi"
              v-model.number="formData.rbi"
              type="number"
              min="0"
              :disabled="saving"
              :class="{ error: errors.rbi }"
            />
            <span v-if="errors.rbi" class="error-message">{{ errors.rbi }}</span>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" @click="handleCancel" :disabled="saving" class="cancel-btn">
            Cancel
          </button>
          <button type="submit" :disabled="saving" class="save-btn">
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.player-edit-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.player-edit-modal {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 2px solid #e0e0e0;
}

.modal-header h2 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.6rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #666;
  cursor: pointer;
  padding: 4px 8px;
  transition: color 0.2s;
}

.close-btn:hover:not(:disabled) {
  color: #d32f2f;
}

.close-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.edit-form {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

label {
  display: block;
  margin-bottom: 6px;
  color: #555;
  font-weight: 500;
  font-size: 0.9rem;
}

input {
  width: 100%;
  padding: 10px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

input:focus {
  outline: none;
  border-color: #1976d2;
}

input.error {
  border-color: #d32f2f;
}

input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

.error-message {
  display: block;
  color: #d32f2f;
  font-size: 0.85rem;
  margin-top: 4px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.cancel-btn,
.save-btn {
  padding: 10px 24px;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.cancel-btn {
  background: #f5f5f5;
  color: #666;
}

.cancel-btn:hover:not(:disabled) {
  background: #e0e0e0;
}

.save-btn {
  background: #1976d2;
  color: white;
}

.save-btn:hover:not(:disabled) {
  background: #1565c0;
}

.cancel-btn:disabled,
.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .player-edit-modal {
    width: 95%;
  }

  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
