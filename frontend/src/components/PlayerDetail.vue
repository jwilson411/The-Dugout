<script setup>
defineProps({
  player: {
    type: Object,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: String,
    default: null
  }
})

defineEmits(['close', 'retry', 'edit'])
</script>

<template>
  <div class="player-detail-overlay" @click="$emit('close')">
    <div class="player-detail" @click.stop>
      <div class="detail-header">
        <div class="header-info">
          <h2>{{ player.name }}</h2>
          <div v-if="player.position" class="player-position">{{ player.position }}</div>
        </div>
        <div class="header-actions">
          <button class="edit-btn" @click="$emit('edit', player)" title="Edit player">
            ✏️ Edit
          </button>
          <button class="close-btn" @click="$emit('close')" title="Close">
            ✕
          </button>
        </div>
      </div>

      <div class="detail-stats">
        <h3>Career Statistics</h3>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="label">Games</span>
            <span class="value">{{ player.games || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="label">At Bats</span>
            <span class="value">{{ player.atBats || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="label">Runs</span>
            <span class="value">{{ player.runs || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="label">Hits</span>
            <span class="value">{{ player.hits }}</span>
          </div>
          <div class="stat-item">
            <span class="label">Doubles</span>
            <span class="value">{{ player.doubles || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="label">Triples</span>
            <span class="value">{{ player.triples || 0 }}</span>
          </div>
          <div class="stat-item">
            <span class="label">Home Runs</span>
            <span class="value">{{ player.homeRuns }}</span>
          </div>
          <div class="stat-item">
            <span class="label">RBI</span>
            <span class="value">{{ player.rbi || 0 }}</span>
          </div>
          <div class="stat-item" v-if="player.walks">
            <span class="label">Walks</span>
            <span class="value">{{ player.walks }}</span>
          </div>
          <div class="stat-item" v-if="player.strikeouts">
            <span class="label">Strikeouts</span>
            <span class="value">{{ player.strikeouts }}</span>
          </div>
          <div class="stat-item" v-if="player.stolenBases">
            <span class="label">Stolen Bases</span>
            <span class="value">{{ player.stolenBases }}</span>
          </div>
          <div class="stat-item" v-if="player.caughtStealing">
            <span class="label">Caught Stealing</span>
            <span class="value">{{ player.caughtStealing }}</span>
          </div>
        </div>

        <h3>Advanced Statistics</h3>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="label">Batting Avg</span>
            <span class="value">{{ player.battingAverage.toFixed(3) }}</span>
          </div>
          <div class="stat-item" v-if="player.onBasePercentage">
            <span class="label">OBP</span>
            <span class="value">{{ player.onBasePercentage.toFixed(3) }}</span>
          </div>
          <div class="stat-item" v-if="player.sluggingPercentage">
            <span class="label">SLG</span>
            <span class="value">{{ player.sluggingPercentage.toFixed(3) }}</span>
          </div>
          <div class="stat-item" v-if="player.onBasePlusSlugging">
            <span class="label">OPS</span>
            <span class="value">{{ player.onBasePlusSlugging.toFixed(3) }}</span>
          </div>
        </div>
      </div>

      <div class="detail-description">
        <h3>Player Analysis</h3>
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Generating player analysis...</p>
        </div>
        <div v-else-if="error" class="error-state">
          <p class="error-message">{{ error }}</p>
          <button class="retry-btn" @click="$emit('retry')">
            Retry
          </button>
        </div>
        <div v-else-if="description" class="description-content">
          {{ description }}
        </div>
        <div v-else class="empty-state">
          No description available
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.player-detail-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  justify-content: flex-end;
}

.player-detail {
  width: 50%;
  height: 100vh;
  background: #f8f9fa;
  box-shadow: -2px 0 16px rgba(0, 0, 0, 0.3);
  padding: 32px;
  overflow-y: auto;
  z-index: 1000;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 2px solid #dee2e6;
}

.header-info h2 {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-size: 2rem;
}

.player-position {
  font-size: 1rem;
  color: #6c757d;
  font-weight: 500;
}

.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.edit-btn {
  background: #4caf50;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s;
}

.edit-btn:hover {
  background: #45a049;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.8rem;
  color: #666;
  cursor: pointer;
  padding: 4px 8px;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #d32f2f;
}

.detail-stats {
  margin-bottom: 32px;
}

.detail-stats h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
  font-size: 1.3rem;
  font-weight: 600;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 32px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-item .label {
  font-size: 0.75rem;
  color: #6c757d;
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.stat-item .value {
  font-size: 1.4rem;
  color: #1976d2;
  font-weight: 700;
}

.detail-description {
  margin-top: 32px;
}

.detail-description h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
  font-size: 1.3rem;
  font-weight: 600;
}

.loading-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 8px;
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1976d2;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p {
  color: #666;
  font-size: 1rem;
}

.error-state {
  padding: 40px;
  text-align: center;
  background: white;
  border-radius: 8px;
}

.error-message {
  color: #d32f2f;
  margin-bottom: 20px;
  font-size: 1rem;
}

.retry-btn {
  background: #1976d2;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.2s;
}

.retry-btn:hover {
  background: #1565c0;
}

.description-content {
  line-height: 1.8;
  color: #333;
  padding: 24px;
  background: white;
  border-radius: 8px;
  border-left: 4px solid #1976d2;
  font-size: 1rem;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
  background: white;
  border-radius: 8px;
  font-size: 1rem;
}

@media (max-width: 1200px) {
  .player-detail {
    width: 60%;
  }

  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .player-detail {
    width: 100%;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
