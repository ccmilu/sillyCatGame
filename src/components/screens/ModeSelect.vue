<script setup lang="ts">
import PixelButton from '../common/PixelButton.vue'
import PixelPanel from '../common/PixelPanel.vue'
import { useGameStore } from '@/stores/gameStore'
import { useScoreStore } from '@/stores/scoreStore'

const gameStore = useGameStore()
const scoreStore = useScoreStore()

function selectMode(mode: 'cat' | 'blogger') {
  gameStore.setMode(mode)
  scoreStore.reset()
  gameStore.startGame()
}

function goBack() {
  gameStore.setScreen('menu')
}
</script>

<template>
  <div class="mode-select">
    <h2 class="title">选择模式</h2>

    <div class="modes">
      <PixelPanel class="mode-card" @click="selectMode('cat')">
        <div class="mode-icon">🐱</div>
        <h3 class="mode-title">小猫模式</h3>
        <p class="mode-desc">
          你是小猫！<br>
          记住物品位置，<br>
          看博主表情猜答案
        </p>
        <div class="mode-features">
          <span>🧠 记忆考验</span>
          <span>👀 察言观色</span>
        </div>
      </PixelPanel>

      <PixelPanel class="mode-card" @click="selectMode('blogger')">
        <div class="mode-icon">👩</div>
        <h3 class="mode-title">博主模式</h3>
        <p class="mode-desc">
          你是博主！<br>
          发出指令，<br>
          看小猫蒙对蒙错
        </p>
        <div class="mode-features">
          <span>🎯 发出指令</span>
          <span>😂 观察小猫</span>
        </div>
      </PixelPanel>
    </div>

    <PixelButton variant="secondary" @click="goBack">
      返回
    </PixelButton>
  </div>
</template>

<style scoped>
.mode-select {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  padding: 24px;
  min-height: 100vh;
  justify-content: center;
}

.title {
  font-size: 32px;
  color: var(--text-primary);
  text-transform: uppercase;
  letter-spacing: 4px;
  text-shadow: 4px 4px 0 var(--accent);
}

.modes {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  justify-content: center;
}

.mode-card {
  width: 280px;
  cursor: pointer;
  transition: transform 0.2s;
  text-align: center;
}

.mode-card:hover {
  transform: translateY(-8px);
}

.mode-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.mode-title {
  font-size: 24px;
  color: var(--accent);
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.mode-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 16px;
}

.mode-features {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  color: var(--success);
}

@media (max-width: 640px) {
  .modes {
    flex-direction: column;
  }

  .mode-card {
    width: 100%;
    max-width: 300px;
  }
}
</style>
