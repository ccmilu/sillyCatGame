<script setup lang="ts">
import { ref, onMounted, watch, provide, computed } from 'vue'
import PixelButton from '../common/PixelButton.vue'
import PixelSprite from '../common/PixelSprite.vue'
import GameHeader from '../ui/GameHeader.vue'
import Blogger from '../characters/Blogger.vue'
import SpeechBubble from '../ui/SpeechBubble.vue'
import { useGameStore } from '@/stores/gameStore'
import { useScoreStore } from '@/stores/scoreStore'
import { useHistoryStore } from '@/stores/historyStore'
import { useExpressionHint } from '@/composables/useExpressionHint'
import { useAudio } from '@/composables/useAudio'
import { getRandomItems, getRandomTarget } from '@/data/items'

const gameStore = useGameStore()
const scoreStore = useScoreStore()
const historyStore = useHistoryStore()
const expressionHint = useExpressionHint()
const { playZhenbang } = useAudio()

// 提供察言观色功能给子组件
provide('expressionHint', expressionHint)

const speechText = ref('')
const showSpeech = ref(false)

// 槽位位置映射 - 用于动画
// slotPositions[i] 表示原始位置 i 的物品现在在哪个显示位置
const slotPositions = ref<number[]>([])

// 正在交换的两个位置（用于高亮动画）
const swappingSlots = ref<[number, number] | null>(null)

// 物品槽位宽度（用于计算偏移）
const GAP = 16

// 动态计算槽位宽度（适配移动端）
const slotWidth = computed(() => {
  if (typeof window !== 'undefined' && window.innerWidth <= 480) {
    return 64 + GAP  // 移动端: 64px + 16px gap
  }
  return 80 + GAP    // 桌面端: 80px + 16px gap
})

// 根据原始顺序排列物品，但使用 transform 偏移
const displayItems = computed(() => {
  const items = gameStore.items
  if (items.length === 0) return []

  return items.map((item, originalIndex) => {
    const currentDisplayPos = slotPositions.value[originalIndex] ?? originalIndex
    const offset = (currentDisplayPos - originalIndex) * slotWidth.value
    return {
      item,
      originalIndex,
      currentDisplayPos,
      offset
    }
  })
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

  // 初始化位置映射（原位）
  slotPositions.value = items.map((_, i) => i)
  swappingSlots.value = null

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

  const shuffleCount = gameStore.shuffleCount

  for (let i = 0; i < shuffleCount; i++) {
    // 随机选两个不同位置交换
    const positions = [...slotPositions.value]
    const idx1 = Math.floor(Math.random() * positions.length)
    let idx2 = Math.floor(Math.random() * positions.length)
    while (idx2 === idx1) {
      idx2 = Math.floor(Math.random() * positions.length)
    }

    // 找到在这两个显示位置的原始索引
    const origIdx1 = slotPositions.value.findIndex(p => p === idx1)
    const origIdx2 = slotPositions.value.findIndex(p => p === idx2)

    // 高亮正在交换的槽位
    swappingSlots.value = [idx1, idx2]

    // 交换位置
    const newPositions = [...slotPositions.value]
    newPositions[origIdx1] = idx2
    newPositions[origIdx2] = idx1
    slotPositions.value = newPositions

    // 同步到 gameStore
    const shuffledPositions = Array(gameStore.items.length).fill(0)
    slotPositions.value.forEach((displayPos, origIdx) => {
      shuffledPositions[displayPos] = origIdx
    })
    gameStore.setShuffledPositions(shuffledPositions)

    // 等待动画完成
    await delay(500)
    swappingSlots.value = null
    await delay(100)
  }

  await delay(300)
  gameStore.setState('selecting')
}

function selectItem(originalIndex: number) {
  if (gameStore.state !== 'selecting') return

  // 找到这个原始位置的物品现在在哪个显示位置
  const displayPos = slotPositions.value[originalIndex]
  gameStore.selectPosition(displayPos)
  gameStore.setState('revealing')
  expressionHint.reset()

  setTimeout(() => {
    showResult()
  }, 500)
}

function showResult() {
  const correct = gameStore.isCorrectSelection
  scoreStore.recordResult(correct)

  if (correct) {
    playZhenbang()
  }

  gameStore.setState('rewarding')

  setTimeout(() => {
    // 记录到历史
    if (gameStore.currentRound >= gameStore.maxRounds) {
      historyStore.recordGameResult(
        'cat',
        scoreStore.fishCount,
        scoreStore.maxCombo,
        scoreStore.totalCorrect,
        scoreStore.totalRounds
      )
    }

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

// 检查某个显示位置是否正在交换
function isSwapping(displayPos: number): boolean {
  if (!swappingSlots.value) return false
  return swappingSlots.value.includes(displayPos)
}

// 处理hover事件
function handleMouseEnter(originalIndex: number) {
  if (gameStore.state !== 'selecting') return
  const displayPos = slotPositions.value[originalIndex]
  expressionHint.handleMouseEnter(displayPos)
}

function handleMouseLeave() {
  expressionHint.handleMouseLeave()
}

function handleTouch(originalIndex: number) {
  if (gameStore.state !== 'selecting') return
  const displayPos = slotPositions.value[originalIndex]
  expressionHint.handleTouch(displayPos)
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
          <div
            v-for="{ item, originalIndex, currentDisplayPos, offset } in displayItems"
            :key="item.id"
            class="item-slot-wrapper"
            :style="{ '--slot-offset': `${offset}px` }"
            :class="{
              'is-swapping': isSwapping(currentDisplayPos),
              'is-covered': isCovered && !isRevealing,
              'is-selectable': isSelecting,
              'is-selected': gameStore.selectedPosition === currentDisplayPos,
              'is-revealed': isRevealing,
              'is-target': isRevealing && gameStore.targetPosition === currentDisplayPos,
              'is-wrong': isRevealing && gameStore.selectedPosition === currentDisplayPos && gameStore.targetPosition !== currentDisplayPos
            }"
            @click="selectItem(originalIndex)"
            @mouseenter="handleMouseEnter(originalIndex)"
            @mouseleave="handleMouseLeave"
            @touchstart.passive="handleTouch(originalIndex)"
          >
            <div class="item-content">
              <span class="item-emoji">{{ item.emoji }}</span>
            </div>
            <div v-if="isCovered && !isRevealing" class="cover">
              <PixelSprite emoji="🥣" :size="72" alt="碗" />
            </div>
            <div v-if="gameStore.selectedPosition === currentDisplayPos" class="selection-indicator">
              <PixelSprite emoji="🐾" :size="36" alt="猫爪" />
            </div>
          </div>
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
            <span>注意看碗的移动!</span>
          </template>
          <template v-else-if="gameStore.state === 'selecting'">
            <span>选择正确的物品! 👀 看看博主表情</span>
          </template>
        </div>
      </div>

      <!-- 小猫区域 -->
      <div class="cat-area">
        <div class="cat-sprite" :class="{ 'is-thinking': gameStore.state === 'selecting' }">
          <PixelSprite emoji="🐱" :size="96" alt="小猫" />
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
  /* 底部留出更多空间，适配移动端浏览器地址栏/工具栏 */
  padding-bottom: calc(60px + env(safe-area-inset-bottom, 0px));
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
  flex-wrap: nowrap;
  justify-content: center;
}

/* 物品槽位 */
.item-slot-wrapper {
  width: 80px;
  height: 80px;
  background: var(--bg-card);
  border: 4px solid var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: default;
  transform: translateX(var(--slot-offset, 0));
  transition: transform 0.4s ease-in-out, box-shadow 0.3s, border-color 0.3s;
}

.item-slot-wrapper.is-swapping {
  z-index: 10;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.item-slot-wrapper.is-selectable {
  cursor: pointer;
}

.item-slot-wrapper.is-selectable:hover {
  border-color: var(--accent);
  box-shadow: 0 4px 0 0 rgba(0, 0, 0, 0.3);
}

.item-slot-wrapper.is-selected {
  border-color: var(--warning);
  box-shadow: 0 0 0 4px var(--warning);
}

.item-slot-wrapper.is-target.is-revealed {
  border-color: var(--success);
  box-shadow: 0 0 0 4px var(--success);
  animation: correct-pulse 0.5s ease-out;
}

@keyframes correct-pulse {
  0% { transform: translateX(var(--slot-offset, 0)) scale(1); }
  50% { transform: translateX(var(--slot-offset, 0)) scale(1.1); }
  100% { transform: translateX(var(--slot-offset, 0)) scale(1); }
}

.item-slot-wrapper.is-wrong {
  border-color: var(--accent);
  box-shadow: 0 0 0 4px var(--accent);
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(var(--slot-offset, 0)); }
  25% { transform: translateX(calc(var(--slot-offset, 0) - 8px)); }
  75% { transform: translateX(calc(var(--slot-offset, 0) + 8px)); }
}

.item-content {
  font-size: 40px;
  transition: opacity 0.3s;
}

.item-slot-wrapper.is-covered:not(.is-revealed) .item-content {
  opacity: 0;
}

.cover {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  background: var(--bg-secondary);
}

.selection-indicator {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 20px;
  animation: paw-bounce 0.5s ease-out;
}

@keyframes paw-bounce {
  0% { transform: translateX(-50%) translateY(-20px); opacity: 0; }
  50% { transform: translateX(-50%) translateY(5px); }
  100% { transform: translateX(-50%) translateY(0); opacity: 1; }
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

@media (max-width: 480px) {
  .item-slot-wrapper {
    width: 64px;
    height: 64px;
  }

  .item-content {
    font-size: 32px;
  }

  .cover {
    font-size: 40px;
  }
}
</style>
