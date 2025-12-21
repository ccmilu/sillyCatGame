<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import PixelButton from '../common/PixelButton.vue'
import GameHeader from '../ui/GameHeader.vue'
import GameStage from '../game/GameStage.vue'
import SpeechBubble from '../ui/SpeechBubble.vue'
import { useGameStore } from '@/stores/gameStore'
import { useGame } from '@/composables/useGame'

const gameStore = useGameStore()
const { initRound } = useGame()

const speechText = ref('')
const showSpeech = ref(false)

// 初始化回合
onMounted(() => {
  initRound()
})

// 监听游戏状态
watch(() => gameStore.state, (state) => {
  if (state === 'speaking' && gameStore.targetItem) {
    speechText.value = gameStore.targetItem.name
    showSpeech.value = true
  } else if (state === 'revealing') {
    showSpeech.value = false
  }
})

function handleExit() {
  gameStore.goToMenu()
}
</script>

<template>
  <div class="game-container">
    <GameHeader />

    <div class="game-area">
      <!-- 博主区域 -->
      <div class="blogger-area">
        <div class="blogger-sprite">👩</div>
        <SpeechBubble v-if="showSpeech" :text="speechText" />
      </div>

      <!-- 游戏舞台 -->
      <GameStage />

      <!-- 小猫区域 -->
      <div class="cat-area">
        <div class="cat-sprite">🐱</div>
      </div>
    </div>

    <div class="game-controls">
      <PixelButton variant="secondary" size="sm" @click="handleExit">
        退出
      </PixelButton>
    </div>
  </div>
</template>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 16px;
  gap: 16px;
}

.game-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 16px 0;
}

.blogger-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.blogger-sprite {
  font-size: 64px;
}

.cat-area {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.cat-sprite {
  font-size: 64px;
  animation: cat-idle 2s ease-in-out infinite;
}

@keyframes cat-idle {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

.game-controls {
  display: flex;
  justify-content: center;
  padding: 16px 0;
}
</style>
