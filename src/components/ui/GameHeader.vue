<script setup lang="ts">
import { useGameStore } from '@/stores/gameStore'
import { useScoreStore } from '@/stores/scoreStore'

const gameStore = useGameStore()
const scoreStore = useScoreStore()
</script>

<template>
  <div class="game-header">
    <div class="header-left">
      <span class="round-info">
        回合 {{ gameStore.currentRound }}/{{ gameStore.maxRounds }}
      </span>
    </div>

    <div class="header-center">
      <span class="fish-display">
        🐟 {{ scoreStore.fishCount }}
      </span>
    </div>

    <div class="header-right">
      <div v-if="scoreStore.combo >= 3" class="combo-display">
        <span class="combo-value">{{ scoreStore.combo }}x</span>
        <span class="combo-label">连击!</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--bg-secondary);
  border-bottom: 4px solid var(--text-secondary);
}

.header-left,
.header-center,
.header-right {
  flex: 1;
}

.header-center {
  text-align: center;
}

.header-right {
  text-align: right;
}

.round-info {
  font-size: 14px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 2px;
}

.fish-display {
  font-size: 20px;
  color: var(--fish-gold);
}

.combo-display {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 4px 12px;
  background: var(--warning);
  color: var(--bg-primary);
}

.combo-value {
  font-size: 18px;
  font-weight: bold;
}

.combo-label {
  font-size: 10px;
  text-transform: uppercase;
}
</style>
