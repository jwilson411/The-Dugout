<script setup>
defineProps({
  player: {
    type: Object,
    required: true
  }
})

defineEmits(['player-clicked', 'edit-clicked'])
</script>

<template>
  <div class="player-card" @click="$emit('player-clicked', player._id)">
    <button
      class="edit-icon"
      @click.stop="$emit('edit-clicked', player)"
      title="Edit player"
    >
      ✏️
    </button>
    <div class="player-header">
      <div class="player-name">{{ player.name }}</div>
      <div v-if="player.position" class="player-position">{{ player.position }}</div>
    </div>
    <div class="player-stats">
      <div class="stat-row">
        <div class="stat">
          <span class="stat-label">Games</span>
          <span class="stat-value">{{ player.games || 0 }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">At Bats</span>
          <span class="stat-value">{{ player.atBats || 0 }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Runs</span>
          <span class="stat-value">{{ player.runs || 0 }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Hits</span>
          <span class="stat-value">{{ player.hits }}</span>
        </div>
      </div>
      <div class="stat-row">
        <div class="stat">
          <span class="stat-label">Doubles</span>
          <span class="stat-value">{{ player.doubles || 0 }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Triples</span>
          <span class="stat-value">{{ player.triples || 0 }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">HR</span>
          <span class="stat-value">{{ player.homeRuns }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">RBI</span>
          <span class="stat-value">{{ player.rbi || 0 }}</span>
        </div>
      </div>
      <div class="stat-row">
        <div class="stat">
          <span class="stat-label">Avg</span>
          <span class="stat-value">{{ player.battingAverage.toFixed(3) }}</span>
        </div>
        <div class="stat" v-if="player.onBasePercentage">
          <span class="stat-label">OBP</span>
          <span class="stat-value">{{ player.onBasePercentage.toFixed(3) }}</span>
        </div>
        <div class="stat" v-if="player.sluggingPercentage">
          <span class="stat-label">SLG</span>
          <span class="stat-value">{{ player.sluggingPercentage.toFixed(3) }}</span>
        </div>
        <div class="stat" v-if="player.onBasePlusSlugging">
          <span class="stat-label">OPS</span>
          <span class="stat-value">{{ player.onBasePlusSlugging.toFixed(3) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.player-card {
  position: relative;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.player-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
  border-color: #1976d2;
}

.edit-icon {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.05);
  color: #666;
  border: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  opacity: 0.5;
}

.edit-icon:hover {
  background: rgba(0, 0, 0, 0.1);
  color: #333;
  opacity: 1;
  transform: scale(1.1);
}

.player-card:hover .edit-icon {
  opacity: 1;
}

.player-header {
  margin-bottom: 16px;
  padding-right: 36px;
}

.player-name {
  font-size: 1.3rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.player-position {
  font-size: 0.85rem;
  color: #666;
  font-weight: 500;
}

.player-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 0.7rem;
  color: #999;
  text-transform: uppercase;
  font-weight: 500;
}

.stat-value {
  font-size: 1rem;
  font-weight: 600;
  color: #1976d2;
}
</style>
