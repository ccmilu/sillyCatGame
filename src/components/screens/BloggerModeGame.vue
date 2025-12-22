<script setup lang="ts">
import { ref, onMounted, computed, reactive } from 'vue'
import PixelButton from '../common/PixelButton.vue'
import PixelSprite from '../common/PixelSprite.vue'
import GameHeader from '../ui/GameHeader.vue'
import SpeechBubble from '../ui/SpeechBubble.vue'
import { useGameStore } from '@/stores/gameStore'
import { useScoreStore } from '@/stores/scoreStore'
import { useHistoryStore } from '@/stores/historyStore'
import { useTugOfWar, type TugOfWarState } from '@/composables/useCatBehavior'
import { useAudio } from '@/composables/useAudio'
import { getRandomItems } from '@/data/items'

const gameStore = useGameStore()
const scoreStore = useScoreStore()
const historyStore = useHistoryStore()
const { playZhenbang } = useAudio()

const speechText = ref('')
const showSpeech = ref(false)
const catEmoji = ref('🐱')
const bloggerEmoji = ref('👩')  // 博主表情
const catThought = ref('')
const catPawPosition = ref<number | null>(null)
const showResult = ref(false)
const resultCorrect = ref(false)

// 物品行 ref（用于计算爪子位置）
const itemsRowRef = ref<HTMLElement | null>(null)

// 槽位位置映射 - 用于动画
const slotPositions = ref<number[]>([])
const swappingSlots = ref<[number, number] | null>(null)
const GAP = 16

// 动态计算槽位宽度（适配移动端）
const slotWidth = computed(() => {
  if (typeof window !== 'undefined' && window.innerWidth <= 480) {
    return 64 + GAP  // 移动端: 64px + 16px gap
  }
  return 80 + GAP    // 桌面端: 80px + 16px gap
})

// 拉扯阶段相关
const tugOfWarController = ref<ReturnType<typeof useTugOfWar> | null>(null)
const tugState = ref<TugOfWarState | null>(null)
const isTugOfWar = computed(() => gameStore.state === 'tug-of-war')
const catLookingUp = ref(false)

// 旧的暗示阶段（保留兼容）
const hintCounts = ref<number[]>([])
const hintTimeLeft = ref(3)
const isHinting = computed(() => gameStore.state === 'hinting')

// 点击动画状态
const clickAnimations = reactive<{ [key: number]: { bounce: boolean, floats: number[] } }>({})
const lastClickTime = ref(0)
const CLICK_COOLDOWN = 150 // 点击冷却时间 ms

// 根据原始顺序排列物品，使用 transform 偏移实现动画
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

const isRevealing = computed(() => ['revealing', 'rewarding'].includes(gameStore.state))

// 计算浮动爪子的位置（相对于物品行中心）
const floatingPawStyle = computed(() => {
  if (catPawPosition.value === null || !isTugOfWar.value) {
    return { display: 'none' }
  }

  const itemCount = gameStore.items.length
  const totalWidth = itemCount * slotWidth.value - GAP  // 减去最后一个gap
  const halfTotal = totalWidth / 2

  // 爪子应该在第 catPawPosition 个物品的中心
  const slotCenter = catPawPosition.value * slotWidth.value + (slotWidth.value - GAP) / 2

  // 相对于中心的偏移
  const offsetX = slotCenter - halfTotal

  // 使用 CSS 变量传递位置，避免和动画冲突
  return {
    '--paw-offset': `${offsetX}px`,
    '--paw-transition': tugState.value?.isLockdown ? '0.15s' : '0.3s'
  } as Record<string, string>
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

  // 初始化位置映射（原位）
  slotPositions.value = items.map((_, i) => i)
  swappingSlots.value = null

  // 重置拉扯相关状态
  tugOfWarController.value = null
  tugState.value = null
  catLookingUp.value = false

  // 重置暗示相关状态（旧）
  hintCounts.value = Array(items.length).fill(0)
  hintTimeLeft.value = 3

  // 初始化点击动画状态
  items.forEach((_, i) => {
    clickAnimations[i] = { bounce: false, floats: [] }
  })

  catEmoji.value = '🐱'
  bloggerEmoji.value = '👩'  // 重置博主表情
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
    startShuffleAndHint()
  }, 1500)
}

async function startShuffleAndHint() {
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

  // 进入拉扯阶段
  startTugOfWar()
}

// 开始拉扯阶段
function startTugOfWar() {
  gameStore.setState('tug-of-war')
  catEmoji.value = '🐱'
  catThought.value = '喵?'
  bloggerEmoji.value = '👩'

  // 创建拉扯控制器
  const controller = useTugOfWar(gameStore.items.length, gameStore.targetPosition)
  tugOfWarController.value = controller

  // 开始拉扯
  controller.start((state: TugOfWarState) => {
    tugState.value = state
    catPawPosition.value = state.pawPosition

    // 更新小猫和博主表情
    updateExpressionsForTugState(state)

    // 时间到，显示结果
    if (state.timeRemaining <= 0) {
      endTugOfWar(state.pawPosition)
    }
  })
}

// 根据拉扯状态更新表情
function updateExpressionsForTugState(state: TugOfWarState) {
  const isOnTarget = state.pawPosition === gameStore.targetPosition

  if (state.isCharging) {
    // 爪子要跑了
    catEmoji.value = '😼'
    catThought.value = '嘿嘿~'
    bloggerEmoji.value = '😰'  // 博主紧张
  } else if (isOnTarget) {
    // 爪子在正确物品上
    catEmoji.value = '🐱'
    catThought.value = '这个?'
    bloggerEmoji.value = '😊'  // 博主开心
  } else {
    // 爪子在错误物品上
    catEmoji.value = '🐱'
    catThought.value = '这个?'
    bloggerEmoji.value = '😟'  // 博主担心
  }

  // 决胜期特殊表情
  if (state.isLockdown) {
    if (isOnTarget) {
      bloggerEmoji.value = '😊'
    } else {
      bloggerEmoji.value = '😰'
    }
  }
}

// 结束拉扯阶段
async function endTugOfWar(finalPosition: number) {
  const isCorrect = finalPosition === gameStore.targetPosition

  // 停止拉扯
  if (tugOfWarController.value) {
    tugOfWarController.value.stop()
  }

  // 最终选择
  gameStore.selectPosition(finalPosition)
  catPawPosition.value = finalPosition

  await delay(300)

  // 显示结果
  gameStore.setState('revealing')
  showResult.value = true
  resultCorrect.value = isCorrect

  scoreStore.recordResult(isCorrect)

  if (isCorrect) {
    catEmoji.value = '😺'
    catThought.value = '喵~'
    bloggerEmoji.value = '😄'  // 博主兴奋
    speechText.value = '真棒!'
    showSpeech.value = true
    playZhenbang()
  } else {
    catEmoji.value = '😿'
    catThought.value = '喵...?'
    bloggerEmoji.value = '😞'  // 博主失望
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

// 处理拉扯点击
function handleTugClick(displayPos: number) {
  if (!isTugOfWar.value || !tugOfWarController.value) return

  // 触发点击动画
  triggerClickAnimation(displayPos)

  // 吸引爪子
  tugOfWarController.value.attractPaw(displayPos)

  // 小猫反应
  triggerCatReaction()
}

// 处理暗示点击（旧）
function handleHintClick(displayPos: number) {
  if (!isHinting.value) return

  // 点击冷却
  const now = Date.now()
  if (now - lastClickTime.value < CLICK_COOLDOWN) return
  lastClickTime.value = now

  // 增加点击计数
  hintCounts.value[displayPos]++

  // 触发点击动画
  triggerClickAnimation(displayPos)

  // 小猫反应
  triggerCatReaction()
}

function triggerClickAnimation(displayPos: number) {
  // 弹跳动画
  clickAnimations[displayPos].bounce = true
  setTimeout(() => {
    clickAnimations[displayPos].bounce = false
  }, 300)

  // 飘字动画
  const floatId = Date.now()
  clickAnimations[displayPos].floats.push(floatId)
  setTimeout(() => {
    const idx = clickAnimations[displayPos].floats.indexOf(floatId)
    if (idx > -1) {
      clickAnimations[displayPos].floats.splice(idx, 1)
    }
  }, 600)
}

function triggerCatReaction() {
  // 小猫抬头看
  catLookingUp.value = true
  catEmoji.value = '😺'
  catThought.value = '喵!'

  setTimeout(() => {
    catLookingUp.value = false
    catEmoji.value = '🐱'
    catThought.value = '喵?'
  }, 400)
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

// 获取位置的点击次数
function getClickCount(displayPos: number): number {
  return hintCounts.value[displayPos] || 0
}
</script>

<template>
  <div class="game-container">
    <GameHeader />

    <div class="game-area">
      <!-- 博主区域（玩家） -->
      <div class="blogger-area">
        <div class="blogger-sprite">
          <PixelSprite :emoji="bloggerEmoji" :size="96" alt="博主" />
        </div>
        <SpeechBubble v-if="showSpeech" :text="speechText" />
        <div v-if="gameStore.state === 'selecting-target'" class="hint-text">
          点击选择要让小猫找的物品
        </div>
      </div>

      <!-- 物品区域 -->
      <div class="items-area">
        <div class="items-row" ref="itemsRowRef">
          <div
            v-for="{ item, originalIndex, currentDisplayPos, offset } in displayItems"
            :key="item.id"
            class="item-slot-wrapper"
            :style="{ '--slot-offset': `${offset}px` }"
            :class="{
              'is-swapping': isSwapping(currentDisplayPos),
              'is-selectable': gameStore.state === 'selecting-target',
              'is-hintable': isHinting,
              'is-tug-of-war': isTugOfWar,
              'is-bouncing': clickAnimations[currentDisplayPos]?.bounce,
              'is-selected': catPawPosition === currentDisplayPos,
              'is-paw-here': isTugOfWar && catPawPosition === currentDisplayPos,
              'is-revealed': isRevealing,
              'is-target': isRevealing && gameStore.targetPosition === currentDisplayPos,
              'is-wrong': isRevealing && catPawPosition === currentDisplayPos && gameStore.targetPosition !== currentDisplayPos
            }"
            @click="gameStore.state === 'selecting-target' ? selectTarget(originalIndex) : (isTugOfWar ? handleTugClick(currentDisplayPos) : handleHintClick(currentDisplayPos))"
          >
            <div class="item-content">
              <span class="item-emoji">{{ item.emoji }}</span>
            </div>

            <!-- 点击计数气泡（旧暗示阶段） -->
            <div v-if="isHinting && getClickCount(currentDisplayPos) > 0" class="click-bubble">
              {{ getClickCount(currentDisplayPos) }}
            </div>

            <!-- 飘字 +1 -->
            <div
              v-for="floatId in clickAnimations[currentDisplayPos]?.floats || []"
              :key="floatId"
              class="float-text"
            >
              +1
            </div>

            <!-- 波纹效果 -->
            <div v-if="clickAnimations[currentDisplayPos]?.bounce" class="ripple" />

            <!-- 猫爪（揭示阶段才在物品下显示） -->
            <div
              v-if="isRevealing && catPawPosition === currentDisplayPos"
              class="selection-indicator"
            >
              <PixelSprite emoji="🐾" :size="48" alt="猫爪" />
            </div>
          </div>
        </div>

        <!-- 浮动爪子（拉扯阶段） -->
        <div
          v-if="isTugOfWar && catPawPosition !== null"
          class="floating-paw"
          :class="{
            'is-charging': tugState?.isCharging,
            'is-lockdown': tugState?.isLockdown
          }"
          :style="floatingPawStyle"
        >
          <PixelSprite emoji="🐾" :size="56" alt="猫爪" />
        </div>

        <!-- 状态提示 -->
        <div class="state-hint">
          <template v-if="gameStore.state === 'showing-items'">
            <span>物品展示中...</span>
          </template>
          <template v-else-if="gameStore.state === 'shuffling'">
            <span>注意看物品的移动!</span>
          </template>
          <template v-else-if="gameStore.state === 'tug-of-war' && tugState">
            <span class="tug-countdown" :class="{ 'is-lockdown': tugState.isLockdown }">
              <span v-if="tugState.isLockdown">决胜时刻！</span>
              <span v-else>点击物品吸引小猫！</span>
              <span class="countdown" :class="{ 'is-lockdown': tugState.isLockdown }">
                {{ Math.ceil(tugState.timeRemaining) }}
              </span>
            </span>
          </template>
          <template v-else-if="gameStore.state === 'hinting'">
            <span class="hint-countdown">
              点击物品暗示小猫！
              <span class="countdown">{{ hintTimeLeft }}</span>
            </span>
          </template>
          <template v-else-if="gameStore.state === 'cat-selecting'">
            <span>小猫正在思考...</span>
          </template>
        </div>

        <!-- 结果提示 -->
        <div v-if="showResult" class="result-hint">
          <template v-if="resultCorrect">
            <span class="result-emoji">🎉</span>
            <span class="result-text success">小猫选对了!</span>
          </template>
          <template v-else>
            <span class="result-emoji">😅</span>
            <span class="result-text fail">小猫选错了~</span>
          </template>
        </div>
      </div>

      <!-- 小猫区域 -->
      <div class="cat-area">
        <div class="cat-sprite" :class="{ 'is-thinking': isTugOfWar, 'is-looking-up': catLookingUp }">
          <PixelSprite :emoji="catEmoji" :size="96" alt="小猫" />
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

/* 暗示阶段可点击样式 */
.item-slot-wrapper.is-hintable {
  cursor: pointer;
  border-color: var(--warning);
}

.item-slot-wrapper.is-hintable:hover {
  border-color: var(--accent);
  box-shadow: 0 0 12px rgba(255, 107, 107, 0.5);
}

.item-slot-wrapper.is-hintable:active {
  transform: translateX(var(--slot-offset, 0)) scale(0.95);
}

/* 拉扯阶段样式 */
.item-slot-wrapper.is-tug-of-war {
  cursor: pointer;
  border-color: var(--warning);
  transition: transform 0.3s ease-out, box-shadow 0.3s, border-color 0.3s;
}

.item-slot-wrapper.is-tug-of-war:hover {
  border-color: var(--accent);
  box-shadow: 0 0 12px rgba(255, 107, 107, 0.5);
}

.item-slot-wrapper.is-tug-of-war:active {
  transform: translateX(var(--slot-offset, 0)) scale(0.95);
}

.item-slot-wrapper.is-paw-here {
  border-color: var(--success);
  box-shadow: 0 0 16px rgba(76, 175, 80, 0.6);
}

/* 点击弹跳动画 */
.item-slot-wrapper.is-bouncing {
  animation: click-bounce 0.3s ease-out;
  border-color: var(--accent);
  box-shadow: 0 0 20px rgba(255, 107, 107, 0.8);
}

@keyframes click-bounce {
  0% { transform: translateX(var(--slot-offset, 0)) scale(1); }
  30% { transform: translateX(var(--slot-offset, 0)) scale(1.15); }
  100% { transform: translateX(var(--slot-offset, 0)) scale(1); }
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

/* 点击计数气泡 */
.click-bubble {
  position: absolute;
  top: -12px;
  right: -12px;
  width: 28px;
  height: 28px;
  background: var(--accent);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
  animation: bubble-pop 0.3s ease-out;
  box-shadow: 0 2px 8px rgba(255, 107, 107, 0.5);
}

@keyframes bubble-pop {
  0% { transform: scale(0); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}

/* 飘字 +1 */
.float-text {
  position: absolute;
  top: -10px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18px;
  font-weight: bold;
  color: var(--accent);
  pointer-events: none;
  animation: float-up 0.6s ease-out forwards;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

@keyframes float-up {
  0% {
    transform: translateX(-50%) translateY(0);
    opacity: 1;
  }
  100% {
    transform: translateX(-50%) translateY(-40px);
    opacity: 0;
  }
}

/* 波纹效果 */
.ripple {
  position: absolute;
  inset: -4px;
  border: 3px solid var(--accent);
  border-radius: 4px;
  animation: ripple 0.4s ease-out forwards;
  pointer-events: none;
}

@keyframes ripple {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.3);
    opacity: 0;
  }
}

/* 结果阶段的爪子指示器 */
.selection-indicator {
  position: absolute;
  bottom: -24px;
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

/* 浮动爪子（拉扯阶段） */
.floating-paw {
  position: relative;
  margin-top: 16px;
  display: flex;
  justify-content: center;
  transform: translateX(var(--paw-offset, 0));
  transition: transform var(--paw-transition, 0.3s) ease-out;
}

/* 蓄力抖动 - 使用内部元素避免和 transform 冲突 */
.floating-paw.is-charging > * {
  animation: paw-inner-shake 0.1s ease-in-out infinite;
}

@keyframes paw-inner-shake {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: translateX(-4px) rotate(-10deg); }
  75% { transform: translateX(4px) rotate(10deg); }
}

/* 决胜期更激烈的抖动 */
.floating-paw.is-lockdown > * {
  animation: paw-inner-shake-fast 0.06s ease-in-out infinite;
}

@keyframes paw-inner-shake-fast {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: translateX(-6px) rotate(-15deg); }
  75% { transform: translateX(6px) rotate(15deg); }
}

.state-hint {
  font-size: 14px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 2px;
  min-height: 20px;
}

.hint-countdown {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--warning);
  font-weight: bold;
}

/* 拉扯倒计时 */
.tug-countdown {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--warning);
  font-weight: bold;
}

.tug-countdown.is-lockdown {
  color: var(--accent);
  animation: lockdown-text 0.3s ease-in-out infinite;
}

@keyframes lockdown-text {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.countdown {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: var(--accent);
  color: white;
  border-radius: 50%;
  font-size: 16px;
  animation: countdown-pulse 1s ease-in-out infinite;
}

.countdown.is-lockdown {
  background: var(--accent);
  animation: lockdown-countdown 0.3s ease-in-out infinite;
}

@keyframes lockdown-countdown {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

@keyframes countdown-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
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

.cat-sprite.is-looking-up {
  animation: look-up 0.4s ease-out;
}

@keyframes cat-thinking {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  25% { transform: translateY(-4px) rotate(-5deg); }
  75% { transform: translateY(-4px) rotate(5deg); }
}

@keyframes look-up {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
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
