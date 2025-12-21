<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import PixelButton from '../common/PixelButton.vue'
import GameHeader from '../ui/GameHeader.vue'
import SpeechBubble from '../ui/SpeechBubble.vue'
import ItemSlot from '../game/ItemSlot.vue'
import { useGameStore } from '@/stores/gameStore'
import { useScoreStore } from '@/stores/scoreStore'
import { useCatBehavior } from '@/composables/useCatBehavior'
import { getRandomItems } from '@/data/items'
import type { CatState } from '@/types/game'

const gameStore = useGameStore()
const scoreStore = useScoreStore()
const catBehavior = useCatBehavior()

const speechText = ref('')
const showSpeech = ref(false)
const catEmoji = ref('🐱')
const catThought = ref('')
const catPawPosition = ref<number | null>(null)
const showResult = ref(false)
const resultCorrect = ref(false)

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
  return ['shuffling', 'cat-selecting', 'revealing', 'rewarding'].includes(gameStore.state)
})

// 初始化回合
onMounted(() => {
  initRound()
})

function initRound() {
  const items = getRandomItems(gameStore.itemCount)
  gameStore.setItems(items)
  gameStore.initRound()
  gameStore.setState('showing-items')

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
function selectTarget(position: number) {
  if (gameStore.state !== 'selecting-target') return

  // 找到这个位置对应的物品
  const originalIndex = gameStore.shuffledPositions[position]
  const item = gameStore.items[originalIndex]

  gameStore.setTargetItem(item.id)
  speechText.value = item.name
  showSpeech.value = true
  gameStore.setState('speaking')

  // 1.5秒后开始盖住物品
  setTimeout(() => {
    startShuffleAndCatSelection()
  }, 1500)
}

async function startShuffleAndCatSelection() {
  // 盖住物品
  gameStore.setState('covering')
  await delay(500)

  // 打乱位置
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

  // 小猫开始选择
  gameStore.setState('cat-selecting')
  showSpeech.value = false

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

  if (decision.isCorrect) {
    catEmoji.value = '😺'
    catThought.value = '喵~'
    scoreStore.recordResult(true)
    speechText.value = '真棒!'
    showSpeech.value = true
  } else {
    catEmoji.value = '😿'
    catThought.value = '喵...?'
    scoreStore.recordResult(false)
  }

  // 2秒后下一回合
  setTimeout(() => {
    gameStore.nextRound()
    if (gameStore.screen === 'game') {
      initRound()
    }
  }, 2500)
}

function handleCatStateChange(state: CatState, position: number | null) {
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
</script>

<template>
  <div class="game-container">
    <GameHeader />

    <div class="game-area">
      <!-- 博主区域（玩家） -->
      <div class="blogger-area">
        <div class="blogger-sprite">👩</div>
        <SpeechBubble v-if="showSpeech" :text="speechText" />
        <div v-if="gameStore.state === 'selecting-target'" class="hint-text">
          点击选择要让小猫找的物品
        </div>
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
            :selectable="gameStore.state === 'selecting-target'"
            :selected="catPawPosition === displayPosition"
            :revealed="gameStore.state === 'revealing' || gameStore.state === 'rewarding'"
            :is-target="(gameStore.state === 'revealing' || gameStore.state === 'rewarding') && gameStore.targetPosition === displayPosition"
            @select="selectTarget"
          />
        </div>

        <!-- 状态提示 -->
        <div class="state-hint">
          <template v-if="gameStore.state === 'showing-items'">
            <span>物品展示中...</span>
          </template>
          <template v-else-if="gameStore.state === 'shuffling'">
            <span>正在打乱...</span>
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
          {{ catEmoji }}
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
  flex-wrap: wrap;
  justify-content: center;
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
</style>
