<script setup lang="ts">
import { ref, onMounted, watch, provide } from 'vue'
import PixelButton from '../common/PixelButton.vue'
import GameHeader from '../ui/GameHeader.vue'
import GameStage from '../game/GameStage.vue'
import Blogger from '../characters/Blogger.vue'
import SpeechBubble from '../ui/SpeechBubble.vue'
import { useGameStore } from '@/stores/gameStore'
import { useGame } from '@/composables/useGame'
import { useExpressionHint } from '@/composables/useExpressionHint'

const gameStore = useGameStore()
const { initRound } = useGame()
const expressionHint = useExpressionHint()

// 提供察言观色功能给子组件
provide('expressionHint', expressionHint)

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
    expressionHint.reset()
  } else if (state === 'selecting') {
    // 选择阶段隐藏指令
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
        <Blogger
          :emoji="expressionHint.expressionEmoji.value"
          :is-hinting="expressionHint.isHinting.value"
          :intensity="expressionHint.expression.value.intensity"
        />
        <SpeechBubble v-if="showSpeech" :text="speechText" />
      </div>

      <!-- 游戏舞台 -->
      <GameStage />

      <!-- 小猫区域 -->
      <div class="cat-area">
        <div class="cat-sprite" :class="{ 'is-thinking': gameStore.state === 'selecting' }">
          🐱
        </div>
        <div v-if="gameStore.state === 'selecting'" class="cat-thought">
          🤔 要碰哪个呢...
        </div>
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
  width: 100%;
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

.cat-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.cat-sprite {
  font-size: 64px;
  animation: cat-idle 2s ease-in-out infinite;
  transition: transform 0.3s;
}

.cat-sprite.is-thinking {
  animation: cat-thinking 1s ease-in-out infinite;
}

@keyframes cat-idle {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

@keyframes cat-thinking {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  25% {
    transform: translateY(-2px) rotate(-3deg);
  }
  75% {
    transform: translateY(-2px) rotate(3deg);
  }
}

.cat-thought {
  font-size: 14px;
  color: var(--text-secondary);
  animation: thought-fade 2s ease-in-out infinite;
}

@keyframes thought-fade {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.game-controls {
  display: flex;
  justify-content: center;
  padding: 16px 0;
}
</style>
