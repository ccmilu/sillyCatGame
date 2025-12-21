import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameMode, GameScreen, GameState, Item } from '@/types/game'

export const useGameStore = defineStore('game', () => {
  // 界面状态
  const screen = ref<GameScreen>('menu')
  const previousScreen = ref<GameScreen>('menu') // 用于从反馈页返回

  // 游戏模式
  const mode = ref<GameMode>('cat')

  // 游戏状态
  const state = ref<GameState>('idle')

  // 回合信息
  const currentRound = ref(1)
  const maxRounds = ref(5)

  // 物品相关
  const items = ref<Item[]>([])
  const targetItemId = ref<string | null>(null)
  const selectedPosition = ref<number | null>(null)
  const coveredPositions = ref<number[]>([])
  const shuffledPositions = ref<number[]>([])

  // 难度相关
  const itemCount = computed(() => {
    // 3个物品起步，随回合增加到5个
    if (currentRound.value <= 3) return 3
    if (currentRound.value <= 6) return 4
    return 5
  })

  const shuffleCount = computed(() => {
    // 打乱次数也随难度增加
    if (currentRound.value <= 3) return 3
    if (currentRound.value <= 6) return 5
    return 7
  })

  // 目标物品
  const targetItem = computed(() => {
    return items.value.find(item => item.id === targetItemId.value) || null
  })

  // 目标物品的当前位置（打乱后）
  const targetPosition = computed(() => {
    if (targetItemId.value === null) return -1
    const originalIndex = items.value.findIndex(item => item.id === targetItemId.value)
    return shuffledPositions.value.indexOf(originalIndex)
  })

  // 是否选对
  const isCorrectSelection = computed(() => {
    return selectedPosition.value === targetPosition.value
  })

  // 切换界面
  function setScreen(newScreen: GameScreen) {
    screen.value = newScreen
  }

  // 设置游戏模式
  function setMode(newMode: GameMode) {
    mode.value = newMode
  }

  // 开始新游戏
  function startGame() {
    currentRound.value = 1
    state.value = 'idle'
    screen.value = 'game'
    // 不在这里调用 initRound，让组件负责初始化
    items.value = []
    shuffledPositions.value = []
  }

  // 初始化回合
  function initRound() {
    selectedPosition.value = null
    coveredPositions.value = []
    // 使用实际的物品数量初始化位置
    const count = items.value.length > 0 ? items.value.length : itemCount.value
    shuffledPositions.value = Array.from({ length: count }, (_, i) => i)
  }

  // 设置物品列表
  function setItems(newItems: Item[]) {
    items.value = newItems
  }

  // 设置目标物品
  function setTargetItem(itemId: string) {
    targetItemId.value = itemId
  }

  // 设置打乱后的位置
  function setShuffledPositions(positions: number[]) {
    shuffledPositions.value = positions
  }

  // 选择位置
  function selectPosition(position: number) {
    selectedPosition.value = position
  }

  // 更新游戏状态
  function setState(newState: GameState) {
    state.value = newState
  }

  // 下一回合
  function nextRound() {
    if (currentRound.value >= maxRounds.value) {
      screen.value = 'result'
      state.value = 'idle'
    } else {
      currentRound.value++
      state.value = 'showing-items'
      initRound()
    }
  }

  // 结束游戏
  function endGame() {
    screen.value = 'result'
    state.value = 'idle'
  }

  // 返回主菜单
  function goToMenu() {
    screen.value = 'menu'
    state.value = 'idle'
    currentRound.value = 1
    items.value = []
    targetItemId.value = null
  }

  // 前往反馈页面
  function goToFeedback() {
    previousScreen.value = screen.value
    screen.value = 'feedback'
  }

  // 从反馈页返回
  function returnFromFeedback() {
    screen.value = previousScreen.value
  }

  return {
    // 状态
    screen,
    previousScreen,
    mode,
    state,
    currentRound,
    maxRounds,
    items,
    targetItemId,
    selectedPosition,
    coveredPositions,
    shuffledPositions,
    // 计算属性
    itemCount,
    shuffleCount,
    targetItem,
    targetPosition,
    isCorrectSelection,
    // 方法
    setScreen,
    setMode,
    startGame,
    initRound,
    setItems,
    setTargetItem,
    setShuffledPositions,
    selectPosition,
    setState,
    nextRound,
    endGame,
    goToMenu,
    goToFeedback,
    returnFromFeedback
  }
})
