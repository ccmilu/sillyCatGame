<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import PixelButton from '../common/PixelButton.vue'
import PixelSprite from '../common/PixelSprite.vue'
import GameHeader from '../ui/GameHeader.vue'
import SpeechBubble from '../ui/SpeechBubble.vue'
import { useGameStore } from '@/stores/gameStore'
import { useScoreStore } from '@/stores/scoreStore'
import { useHistoryStore } from '@/stores/historyStore'
import { useCatBehavior } from '@/composables/useCatBehavior'
import { useAudio } from '@/composables/useAudio'
import { getRandomItems } from '@/data/items'
import type { CatState } from '@/types/game'

const gameStore = useGameStore()
const scoreStore = useScoreStore()
const historyStore = useHistoryStore()
const catBehavior = useCatBehavior()
const { playZhenbang } = useAudio()

const speechText = ref('')
const showSpeech = ref(false)
const catEmoji = ref('🐱')
const catThought = ref('')
const catPawPosition = ref<number | null>(null)
const showResult = ref(false)
const resultCorrect = ref(false)

// 槽位位置映射 - 用于动画
const slotPositions = ref<number[]>([])
const swappingSlots = ref<[number, number] | null>(null)
const SLOT_WIDTH = 96 // 80px + 16px gap

// 根据原始顺序排列物品，使用 transform 偏移实现动画
const displayItems = computed(() => {
  const items = gameStore.items
  if (items.length === 0) return []

  return items.map((item, originalIndex) => {
    const currentDisplayPos = slotPositions.value[originalIndex] ?? originalIndex
    const offset = (currentDisplayPos - originalIndex) * SLOT_WIDTH
    return {
      item,
      originalIndex,
      currentDisplayPos,
      offset
    }
  })
})

const isRevealing = computed(() => ['revealing', 'rewarding'].includes(gameStore.state))

// 初始化回合
onMounted(() => {
  initRound()
})

function initRound() {
  const items = getRandomItems(gameStore.itemCount)
  gameStore.setItems(items)
  gameStore.initRound()
  gameStore.setState('showing-items')

  // 初始化位置映射（原位）
  slotPositions.value = items.map((_, i) => i)
  swappingSlots.value = null

  catEmoji.value = '🐱'
  catThought.value = ''
  catPawPosition.value = null
  showSpeech.value = false
  showResult.value = false

  // 2秒后进入选择目标阶段
  setTimeout(() => {
    gameStore.setState('selecting-target')
  }, 2000)
}

// 选择目标物品
function selectTarget(originalIndex: number) {
  if (gameStore.state !== 'selecting-target') return

  const item = gameStore.items[originalIndex]

  gameStore.setTargetItem(item.id)
  speechText.value = item.name
  showSpeech.value = true
  gameStore.setState('speaking')

  // 1.5秒后开始打乱
  setTimeout(() => {
    startShuffleAndCatSelection()
  }, 1500)
}

async function startShuffleAndCatSelection() {
  // 直接开始打乱（不遮盖）
  gameStore.setState('shuffling')
  showSpeech.value = false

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

    await delay(500)
    swappingSlots.value = null
    await delay(100)
  }

  await delay(300)

  // 小猫开始选择
  gameStore.setState('cat-selecting')

  // 生成小猫行为
  const decision = catBehavior.generateBehavior(
    gameStore.targetPosition,
    gameStore.items.length,
    gameStore.currentRound
  )

  // 执行小猫行为
  await catBehavior.executeBehavior(decision, handleCatStateChange)

  // 小猫最终选择
  gameStore.selectPosition(decision.finalChoice)
  catPawPosition.value = decision.finalChoice

  await delay(500)

  // 显示结果
  gameStore.setState('revealing')
  showResult.value = true
  resultCorrect.value = decision.isCorrect

  scoreStore.recordResult(decision.isCorrect)

  if (decision.isCorrect) {
    catEmoji.value = '😺'
    catThought.value = '喵~'
    speechText.value = '真棒!'
    showSpeech.value = true
    playZhenbang()
  } else {
    catEmoji.value = '😿'
    catThought.value = '喵...?'
  }

  // 2秒后下一回合
  setTimeout(() => {
    // 记录到历史
    if (gameStore.currentRound >= gameStore.maxRounds) {
      historyStore.recordGameResult(
        'blogger',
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
  }, 2500)
}

function handleCatStateChange(state: CatState, position: number | null) {
  // 将显示位置转换为当前视觉位置
  catPawPosition.value = position

  switch (state) {
    case 'thinking':
      catEmoji.value = '🤔'
      catThought.value = '嗯...'
      break
    case 'hesitating':
      catEmoji.value = '😼'
      catThought.value = '这个...?'
      break
    case 'reaching':
      catEmoji.value = '😸'
      catThought.value = '就是这个!'
      break
  }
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
</script>

<template>
  <div class="game-container">
    <GameHeader />

    <div class="game-area">
      <!-- 博主区域（玩家） -->
      <div class="blogger-area">
        <div class="blogger-sprite">
          <PixelSprite src="/sprites/blogger.png" emoji="👩" :size="64" alt="博主" />
        </div>
        <SpeechBubble v-if="showSpeech" :text="speechText" />
        <div v-if="gameStore.state === 'selecting-target'" class="hint-text">
          点击选择要让小猫找的物品
        </div>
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
              'is-selectable': gameStore.state === 'selecting-target',
              'is-selected': catPawPosition === currentDisplayPos,
              'is-revealed': isRevealing,
              'is-target': isRevealing && gameStore.targetPosition === currentDisplayPos,
              'is-wrong': isRevealing && catPawPosition === currentDisplayPos && gameStore.targetPosition !== currentDisplayPos
            }"
            @click="selectTarget(originalIndex)"
          >
            <div class="item-content">
              <span class="item-emoji">{{ item.emoji }}</span>
            </div>
            <div v-if="catPawPosition === currentDisplayPos" class="selection-indicator">
              <span>🐾</span>
            </div>
          </div>
        </div>

        <!-- 状态提示 -->
        <div class="state-hint">
          <template v-if="gameStore.state === 'showing-items'">
            <span>物品展示中...</span>
          </template>
          <template v-else-if="gameStore.state === 'shuffling'">
            <span>注意看物品的移动!</span>
          </template>
          <template v-else-if="gameStore.state === 'cat-selecting'">
            <span>小猫正在思考...</span>
          </template>
        </div>

        <!-- 结果提示 -->
        <div v-if="showResult" class="result-hint">
          <template v-if="resultCorrect">
            <span class="result-emoji">🎉</span>
            <span class="result-text success">小猫蒙对了!</span>
          </template>
          <template v-else>
            <span class="result-emoji">😅</span>
            <span class="result-text fail">小猫蒙错了~</span>
          </template>
        </div>
      </div>

      <!-- 小猫区域 -->
      <div class="cat-area">
        <div class="cat-sprite" :class="{ 'is-thinking': catBehavior.isAnimating.value }">
          <PixelSprite src="/sprites/cat.png" :emoji="catEmoji" :size="64" alt="小猫" />
        </div>
        <div v-if="catThought" class="cat-thought">
          {{ catThought }}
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

.blogger-sprite {
  font-size: 64px;
}

.hint-text {
  font-size: 14px;
  color: var(--accent);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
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
}

.item-emoji {
  display: block;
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

.state-hint {
  font-size: 14px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 2px;
  min-height: 20px;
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
  font-size: 20px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.result-text.success {
  color: var(--success);
}

.result-text.fail {
  color: var(--accent);
}

.cat-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.cat-sprite {
  font-size: 64px;
  transition: transform 0.3s;
}

.cat-sprite.is-thinking {
  animation: cat-thinking 0.8s ease-in-out infinite;
}

@keyframes cat-thinking {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  25% { transform: translateY(-4px) rotate(-5deg); }
  75% { transform: translateY(-4px) rotate(5deg); }
}

.cat-thought {
  font-size: 14px;
  color: var(--text-secondary);
  background: var(--bg-card);
  padding: 4px 12px;
  border-radius: 12px;
  animation: thought-fade 0.3s ease-out;
}

@keyframes thought-fade {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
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
}
</style>
