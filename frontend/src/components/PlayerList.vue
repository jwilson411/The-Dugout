<script setup>
import PlayerCard from './PlayerCard.vue'

defineProps({
  players: {
    type: Array,
    required: true
  }
})

defineEmits(['player-clicked', 'edit-clicked'])
</script>

<template>
  <div class="player-list">
    <div v-if="players.length === 0" class="empty-state">
      No players found
    </div>
    <PlayerCard
      v-for="player in players"
      :key="player._id"
      :player="player"
      @player-clicked="$emit('player-clicked', $event)"
      @edit-clicked="$emit('edit-clicked', $event)"
    />
  </div>
</template>

<style scoped>
.player-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
  gap: 20px;
  padding: 20px 0;
}

.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 60px;
  color: #999;
  font-size: 1.2rem;
}

@media (max-width: 768px) {
  .player-list {
    grid-template-columns: 1fr;
  }
}
</style>
