<script setup lang="ts">
import PixelButton from '../common/PixelButton.vue'
import PixelPanel from '../common/PixelPanel.vue'
import { useGameStore } from '@/stores/gameStore'
import { useScoreStore } from '@/stores/scoreStore'

const gameStore = useGameStore()
const scoreStore = useScoreStore()

function playAgain() {
  scoreStore.reset()
  gameStore.startGame()
}

function goToMenu() {
  gameStore.goToMenu()
}

function handleFeedback() {
  gameStore.goToFeedback()
}
</script>

<template>
  <div class="result-screen">
    <h2 class="title">游戏结束</h2>

    <PixelPanel class="result-panel">
      <div class="result-header">
        <span class="fish-icon">🐟</span>
        <span class="fish-count">{{ scoreStore.fishCount }}</span>
      </div>

      <div class="stats">
        <div class="stat-item">
          <span class="stat-label">正确率</span>
          <span class="stat-value">{{ scoreStore.accuracy }}%</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">最高连击</span>
          <span class="stat-value text-warning">{{ scoreStore.maxCombo }}x</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">总回合</span>
          <span class="stat-value">{{ scoreStore.totalRounds }}</span>
        </div>
      </div>

      <div class="rating">
        <template v-if="scoreStore.accuracy >= 80">
          <span class="rating-emoji">🌟</span>
          <span class="rating-text">太厉害了！真正的猫语者！</span>
        </template>
        <template v-else-if="scoreStore.accuracy >= 60">
          <span class="rating-emoji">😺</span>
          <span class="rating-text">不错哦！继续加油！</span>
        </template>
        <template v-else-if="scoreStore.accuracy >= 40">
          <span class="rating-emoji">🐱</span>
          <span class="rating-text">还需要多练习察言观色~</span>
        </template>
        <template v-else>
          <span class="rating-emoji">😿</span>
          <span class="rating-text">和大笨猫一样在蒙呢~</span>
        </template>
      </div>
    </PixelPanel>

    <div class="actions">
      <PixelButton @click="playAgain">再玩一次</PixelButton>
      <PixelButton variant="secondary" @click="goToMenu">返回菜单</PixelButton>
      <PixelButton size="sm" variant="secondary" @click="handleFeedback">
        意见反馈
      </PixelButton>
    </div>
  </div>
</template>

<style scoped>
.result-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 32px;
  padding: 24px;
  min-height: 100vh;
}

.title {
  font-size: 36px;
  color: var(--text-primary);
  text-shadow: 4px 4px 0 var(--accent);
  text-transform: uppercase;
  letter-spacing: 4px;
}

.result-panel {
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 24px;
}

.fish-icon {
  font-size: 48px;
  animation: fish-float 2s ease-in-out infinite;
}

@keyframes fish-float {
  0%, 100% {
    transform: translateY(0) rotate(-5deg);
  }
  50% {
    transform: translateY(-10px) rotate(5deg);
  }
}

.fish-count {
  font-size: 48px;
  color: var(--fish-gold);
  font-weight: bold;
}

.stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 16px;
  background: rgba(255, 143, 163, 0.1);
  border-radius: 4px;
}

.stat-label {
  color: var(--text-secondary);
}

.stat-value {
  color: var(--text-primary);
  font-weight: bold;
}

.text-warning {
  color: var(--warning);
}

.rating {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.rating-emoji {
  font-size: 48px;
}

.rating-text {
  font-size: 14px;
  color: var(--text-secondary);
}

.actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}
</style>
