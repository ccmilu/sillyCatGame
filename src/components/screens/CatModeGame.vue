<script setup lang="ts">
import { ref, onMounted, watch, provide, computed } from 'vue'
import PixelButton from '../common/PixelButton.vue'
import GameHeader from '../ui/GameHeader.vue'
import Blogger from '../characters/Blogger.vue'
import SpeechBubble from '../ui/SpeechBubble.vue'
import ItemSlot from '../game/ItemSlot.vue'
import { useGameStore } from '@/stores/gameStore'
import { useScoreStore } from '@/stores/scoreStore'
import { useExpressionHint } from '@/composables/useExpressionHint'
import { getRandomItems, getRandomTarget } from '@/data/items'

const gameStore = useGameStore()
const scoreStore = useScoreStore()
const expressionHint = useExpressionHint()

// 提供察言观色功能给子组件
provide('expressionHint', expressionHint)

const speechText = ref('')
const showSpeech = ref(false)

// 根据打乱后的位置排列物品
const displayItems = computed(() => {
  const items = gameStore.items
  const positions = gameStore.shuffledPositions

  // 确保数据有效
  if (items.length === 0 || positions.length === 0) {
    return []
  }

  return positions.map((originalIndex, displayPosition) => ({
    item: items[originalIndex],
    displayPosition
  })).filter(item => item.item !== undefined)
})

const isCovered = computed(() => {
  return ['covering', 'shuffling', 'selecting', 'revealing', 'rewarding'].includes(gameStore.state)
})

const isSelecting = computed(() => gameStore.state === 'selecting')
const isRevealing = computed(() => ['revealing', 'rewarding'].includes(gameStore.state))

// 初始化回合
onMounted(() => {
  initRound()
})

function initRound() {
  const items = getRandomItems(gameStore.itemCount)
  const target = getRandomTarget(items)

  gameStore.setItems(items)
  gameStore.setTargetItem(target.id)
  gameStore.initRound()
  gameStore.setState('showing-items')

  // 2秒后博主说话
  setTimeout(() => {
    speak()
  }, 2000)
}

function speak() {
  gameStore.setState('speaking')
  if (gameStore.targetItem) {
    speechText.value = gameStore.targetItem.name
    showSpeech.value = true
  }

  // 1.5秒后开始盖住物品
  setTimeout(() => {
    coverItems()
  }, 1500)
}

function coverItems() {
  gameStore.setState('covering')
  showSpeech.value = false

  // 1秒后开始打乱
  setTimeout(() => {
    shuffleItems()
  }, 1000)
}

async function shuffleItems() {
  gameStore.setState('shuffling')

  const positions = [...gameStore.shuffledPositions]
  const shuffleCount = gameStore.shuffleCount

  for (let i = 0; i < shuffleCount; i++) {
    await delay(300)
    const idx1 = Math.floor(Math.random() * positions.length)
    let idx2 = Math.floor(Math.random() * positions.length)
    while (idx2 === idx1) {
      idx2 = Math.floor(Math.random() * positions.length)
    }
    ;[positions[idx1], positions[idx2]] = [positions[idx2], positions[idx1]]
    gameStore.setShuffledPositions([...positions])
  }

  await delay(500)
  gameStore.setState('selecting')
}

function selectItem(position: number) {
  if (gameStore.state !== 'selecting') return

  gameStore.selectPosition(position)
  gameStore.setState('revealing')
  expressionHint.reset()

  setTimeout(() => {
    showResult()
  }, 500)
}

function showResult() {
  const correct = gameStore.isCorrectSelection
  scoreStore.recordResult(correct)

  gameStore.setState('rewarding')

  setTimeout(() => {
    gameStore.nextRound()
    if (gameStore.screen === 'game') {
      initRound()
    }
  }, 2000)
}

function handleExit() {
  gameStore.goToMenu()
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// 监听游戏状态
watch(() => gameStore.state, (state) => {
  if (state === 'revealing') {
    expressionHint.reset()
  }
})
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

      <!-- 物品区域 -->
      <div class="items-area">
        <div class="items-row">
          <ItemSlot
            v-for="{ item, displayPosition } in displayItems"
            :key="item.id"
            :item="item"
            :position="displayPosition"
            :covered="isCovered"
            :selectable="isSelecting"
            :selected="gameStore.selectedPosition === displayPosition"
            :revealed="isRevealing"
            :is-target="isRevealing && gameStore.targetPosition === displayPosition"
            @select="selectItem"
          />
        </div>

        <!-- 结果提示 -->
        <div v-if="gameStore.state === 'rewarding'" class="result-hint">
          <template v-if="gameStore.isCorrectSelection">
            <span class="result-emoji">🎉</span>
            <span class="result-text success">真棒!</span>
          </template>
          <template v-else>
            <span class="result-emoji">😅</span>
            <span class="result-text fail">蒙错了~</span>
          </template>
        </div>

        <!-- 状态提示 -->
        <div class="state-hint">
          <template v-if="gameStore.state === 'showing-items'">
            <span>记住物品的位置...</span>
          </template>
          <template v-else-if="gameStore.state === 'shuffling'">
            <span>正在打乱...</span>
          </template>
          <template v-else-if="gameStore.state === 'selecting'">
            <span>选择正确的物品! 👀 看看博主表情</span>
          </template>
        </div>
      </div>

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

.items-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.items-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.result-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  animation: result-pop 0.5s ease-out;
}

@keyframes result-pop {
  0% { transform: scale(0); opacity: 0; }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); opacity: 1; }
}

.result-emoji {
  font-size: 48px;
}

.result-text {
  font-size: 24px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 4px;
}

.result-text.success {
  color: var(--success);
}

.result-text.fail {
  color: var(--accent);
}

.state-hint {
  font-size: 14px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 2px;
  min-height: 20px;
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
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

@keyframes cat-thinking {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  25% { transform: translateY(-2px) rotate(-3deg); }
  75% { transform: translateY(-2px) rotate(3deg); }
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
