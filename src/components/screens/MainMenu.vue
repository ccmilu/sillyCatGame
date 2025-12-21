<script setup lang="ts">
import PixelButton from '../common/PixelButton.vue'
import PixelPanel from '../common/PixelPanel.vue'
import { useGameStore } from '@/stores/gameStore'

const gameStore = useGameStore()

function handleStart() {
  gameStore.setScreen('mode-select')
}

function handleFeedback() {
  gameStore.goToFeedback()
}
</script>

<template>
  <div class="main-menu">
    <div class="title-area">
      <h1 class="game-title">
        <span class="title-cat">🐱</span>
        <span class="title-text">大笨猫蒙蒙猜</span>
      </h1>
      <p class="subtitle">Cat Grab Game</p>
    </div>

    <PixelPanel class="menu-panel">
      <div class="cat-animation">
        <span class="cat-sprite">🐈</span>
        <span class="paw">🐾</span>
      </div>

      <PixelButton size="lg" @click="handleStart">
        开始游戏
      </PixelButton>

      <div class="tips">
        <p>💡 帮小猫找到正确的物品</p>
        <p>👀 注意观察博主的表情哦</p>
      </div>
    </PixelPanel>

    <div class="footer">
      <PixelButton size="sm" variant="secondary" @click="handleFeedback">
        意见反馈
      </PixelButton>
      <p class="version">v1.0.0 | 像素风格小游戏</p>
    </div>
  </div>
</template>

<style scoped>
.main-menu {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 32px;
  padding: 24px;
  min-height: 100vh;
}

.title-area {
  text-align: center;
}

.game-title {
  font-size: 48px;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
  text-shadow: 4px 4px 0 var(--accent);
}

.title-cat {
  font-size: 64px;
  animation: pixel-bounce 1s ease-in-out infinite;
}

.title-text {
  font-family: var(--font-pixel);
  letter-spacing: 4px;
}

.subtitle {
  font-size: 16px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 8px;
}

.menu-panel {
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.cat-animation {
  font-size: 64px;
  margin-bottom: 16px;
  position: relative;
  display: inline-block;
}

.cat-sprite {
  display: inline-block;
}

.paw {
  position: absolute;
  right: -20px;
  bottom: 0;
  font-size: 24px;
  animation: paw-reach 1.5s ease-in-out infinite;
}

@keyframes paw-reach {
  0%, 100% {
    transform: translateX(0) rotate(0deg);
    opacity: 0;
  }
  50% {
    transform: translateX(10px) rotate(-20deg);
    opacity: 1;
  }
}

@keyframes pixel-bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

.tips {
  font-size: 14px;
  color: var(--text-secondary);
  margin-top: 16px;
}

.tips p {
  margin: 8px 0;
}

.footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.version {
  font-size: 12px;
  color: var(--text-secondary);
  opacity: 0.6;
}

@media (max-width: 480px) {
  .game-title {
    font-size: 32px;
    flex-direction: column;
    gap: 8px;
  }

  .title-cat {
    font-size: 48px;
  }

  .subtitle {
    font-size: 12px;
    letter-spacing: 4px;
  }
}
</style>
