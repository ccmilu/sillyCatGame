import { ref, computed } from 'vue'
import type { CatState } from '@/types/game'

export interface CatAction {
  type: 'think' | 'look' | 'hesitate' | 'reach' | 'retract' | 'final'
  targetPosition?: number
  duration: number
}

export interface CatDecision {
  actions: CatAction[]
  finalChoice: number
  isCorrect: boolean
}

// 加权随机选择
function weightedRandom(weights: number[]): number {
  const total = weights.reduce((sum, w) => sum + w, 0)
  let random = Math.random() * total
  for (let i = 0; i < weights.length; i++) {
    random -= weights[i]
    if (random <= 0) return i
  }
  return weights.length - 1
}

export function useCatBehavior() {
  const currentState = ref<CatState>('idle')
  const currentPosition = ref<number | null>(null)
  const isAnimating = ref(false)

  // 生成小猫的行为序列
  function generateBehavior(
    targetPosition: number,
    totalItems: number,
    round: number,
    hintCounts?: number[]  // 新增：暗示点击次数
  ): CatDecision {
    const actions: CatAction[] = []

    // 计算最终选择
    let finalChoice: number
    let isCorrect: boolean

    if (hintCounts && hintCounts.some(c => c > 0)) {
      // 有暗示数据时，使用加权随机
      // 15% 概率完全随机（小猫不听话）
      if (Math.random() < 0.15) {
        finalChoice = Math.floor(Math.random() * totalItems)
        isCorrect = finalChoice === targetPosition
      } else {
        // 计算每个位置的权重
        const weights = hintCounts.map((count) => {
          // 基础权重
          let weight = 1
          // 点击加成：点击越多权重越高
          weight += count * 2
          return weight
        })

        finalChoice = weightedRandom(weights)
        isCorrect = finalChoice === targetPosition
      }
    } else {
      // 无暗示时，使用原来的随机逻辑
      const baseCorrectRate = Math.min(0.3 + round * 0.02, 0.5)
      isCorrect = Math.random() < baseCorrectRate

      if (isCorrect) {
        finalChoice = targetPosition
      } else {
        do {
          finalChoice = Math.floor(Math.random() * totalItems)
        } while (finalChoice === targetPosition)
      }
    }

    // 1. 思考阶段
    actions.push({
      type: 'think',
      duration: 800 + Math.random() * 500
    })

    // 2. 可能看看博主（察言观色）
    if (Math.random() < 0.6) {
      actions.push({
        type: 'look',
        duration: 500 + Math.random() * 300
      })
    }

    // 3. 犹豫/试探阶段 - 可能会伸出爪子又缩回
    const hesitateCount = Math.floor(Math.random() * 3) // 0-2次犹豫
    const triedPositions: number[] = []

    for (let i = 0; i < hesitateCount; i++) {
      // 随机选一个位置试探
      let tryPosition: number
      do {
        tryPosition = Math.floor(Math.random() * totalItems)
      } while (triedPositions.includes(tryPosition))
      triedPositions.push(tryPosition)

      actions.push({
        type: 'hesitate',
        targetPosition: tryPosition,
        duration: 400 + Math.random() * 300
      })

      actions.push({
        type: 'retract',
        duration: 300
      })

      // 可能再看看博主
      if (Math.random() < 0.4) {
        actions.push({
          type: 'look',
          duration: 400
        })
      }
    }

    // 4. 最终选择
    actions.push({
      type: 'reach',
      targetPosition: finalChoice,
      duration: 500
    })

    actions.push({
      type: 'final',
      targetPosition: finalChoice,
      duration: 300
    })

    return {
      actions,
      finalChoice,
      isCorrect
    }
  }

  // 执行行为序列
  async function executeBehavior(
    decision: CatDecision,
    onStateChange: (state: CatState, position: number | null) => void
  ): Promise<number> {
    isAnimating.value = true

    for (const action of decision.actions) {
      switch (action.type) {
        case 'think':
          currentState.value = 'thinking'
          currentPosition.value = null
          onStateChange('thinking', null)
          break
        case 'look':
          currentState.value = 'thinking'
          onStateChange('thinking', null)
          break
        case 'hesitate':
          currentState.value = 'hesitating'
          currentPosition.value = action.targetPosition ?? null
          onStateChange('hesitating', action.targetPosition ?? null)
          break
        case 'retract':
          currentPosition.value = null
          onStateChange('hesitating', null)
          break
        case 'reach':
          currentState.value = 'reaching'
          currentPosition.value = action.targetPosition ?? null
          onStateChange('reaching', action.targetPosition ?? null)
          break
        case 'final':
          currentPosition.value = action.targetPosition ?? null
          onStateChange('reaching', action.targetPosition ?? null)
          break
      }

      await delay(action.duration)
    }

    isAnimating.value = false
    return decision.finalChoice
  }

  // 重置
  function reset() {
    currentState.value = 'idle'
    currentPosition.value = null
    isAnimating.value = false
  }

  return {
    currentState: computed(() => currentState.value),
    currentPosition: computed(() => currentPosition.value),
    isAnimating: computed(() => isAnimating.value),
    generateBehavior,
    executeBehavior,
    reset
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// ============ 拉扯玩法 (Tug of War) ============

// 小猫性格类型
export type CatPersonality = 'playful' | 'stubborn' | 'normal'

// 拉扯状态
export interface TugOfWarState {
  pawPosition: number           // 当前爪子位置
  isCharging: boolean           // 是否在蓄力（准备跑）
  isLockdown: boolean           // 是否进入决胜期
  timeRemaining: number         // 剩余时间（秒）
  personality: CatPersonality   // 本回合小猫性格
}

// 拉扯控制器
export interface TugOfWarController {
  state: TugOfWarState
  attractPaw: (position: number) => void
  start: (onStateChange: (state: TugOfWarState) => void) => void
  stop: () => number
  reset: () => void
}

// 拉扯阶段配置
const TUG_CONFIG = {
  totalTime: 7,              // 总时间 7秒
  lockdownTime: 1.5,         // 最后1.5秒进入决胜期
  freezeTime: 0.5,           // 最后0.5秒定格
  moveInterval: [1200, 1800], // 小猫移动间隔 1.2-1.8秒
  lockdownMoveInterval: [200, 400], // 决胜期移动间隔（加速）
  chargeTime: 300,           // 蓄力时间 0.3秒
  lockdownChargeTime: 100,   // 决胜期蓄力时间（更短）
  attractResistChance: 0.3,  // 吸引后抵抗跑走的概率
  clickCooldown: 300,        // 点击冷却 0.3秒
}

export function useTugOfWar(itemCount: number, _targetPosition?: number): TugOfWarController {
  // 内部状态
  let pawPosition = Math.floor(Math.random() * itemCount) // 随机初始位置
  let isCharging = false
  let isLockdown = false
  let isFrozen = false  // 最后定格
  let timeRemaining = TUG_CONFIG.totalTime
  let personality: CatPersonality = 'normal'

  // 计时器
  let gameTimer: ReturnType<typeof setInterval> | null = null
  let moveTimer: ReturnType<typeof setTimeout> | null = null
  let chargeTimer: ReturnType<typeof setTimeout> | null = null

  // 状态回调
  let onStateChange: ((state: TugOfWarState) => void) | null = null

  // 吸引位置（玩家点击的位置）
  let attractedPosition: number | null = null

  // 上次点击时间
  let lastClickTime = 0

  // 是否正在运行
  let isRunning = false

  // 随机小猫性格
  function rollPersonality(): CatPersonality {
    const roll = Math.random()
    if (roll < 0.2) return 'playful'    // 20% 调皮
    if (roll < 0.5) return 'stubborn'   // 30% 固执
    return 'normal'                      // 50% 正常
  }

  // 获取当前状态
  function getState(): TugOfWarState {
    return {
      pawPosition,
      isCharging,
      isLockdown,
      timeRemaining,
      personality
    }
  }

  // 通知状态变化
  function notifyChange() {
    if (onStateChange) {
      onStateChange(getState())
    }
  }

  // 随机获取下一个位置（排除当前位置，考虑吸引）
  function getRandomPosition(exclude?: number): number {
    // 如果有吸引位置，有概率留在吸引位置
    if (attractedPosition !== null && pawPosition === attractedPosition) {
      // 根据性格决定抵抗跑走的概率
      let resistChance = TUG_CONFIG.attractResistChance
      if (personality === 'stubborn') resistChance *= 0.5  // 固执猫更容易跑
      if (personality === 'playful') resistChance *= 0.3   // 调皮猫更容易跑

      if (Math.random() < resistChance) {
        return pawPosition  // 留在原地
      }
    }

    let pos: number
    do {
      pos = Math.floor(Math.random() * itemCount)
    } while (pos === exclude)
    return pos
  }

  // 调度下一次移动
  function scheduleNextMove() {
    if (!isRunning || isFrozen) return

    // 获取移动间隔（决胜期加速）
    const [minInterval, maxInterval] = isLockdown
      ? TUG_CONFIG.lockdownMoveInterval
      : TUG_CONFIG.moveInterval

    const delay = minInterval + Math.random() * (maxInterval - minInterval)

    moveTimer = setTimeout(() => {
      if (!isRunning || isFrozen) return

      // 开始蓄力
      isCharging = true
      notifyChange()

      const chargeTime = isLockdown ? TUG_CONFIG.lockdownChargeTime : TUG_CONFIG.chargeTime

      chargeTimer = setTimeout(() => {
        if (!isRunning || isFrozen) {
          isCharging = false
          notifyChange()
          return
        }

        // 移动到新位置
        isCharging = false
        pawPosition = getRandomPosition(pawPosition)
        notifyChange()

        // 调度下一次
        scheduleNextMove()
      }, chargeTime)
    }, delay)
  }

  // 吸引爪子到指定位置
  function attractPaw(position: number) {
    if (!isRunning || isFrozen) return

    // 检查点击冷却
    const now = Date.now()
    if (now - lastClickTime < TUG_CONFIG.clickCooldown) return
    lastClickTime = now

    // 清除当前的蓄力
    if (chargeTimer) {
      clearTimeout(chargeTimer)
      isCharging = false
    }

    // 记录吸引位置
    attractedPosition = position

    // 调皮猫：30%概率跑到其他位置
    if (personality === 'playful' && Math.random() < 0.3) {
      pawPosition = getRandomPosition(position)
    } else {
      pawPosition = position
    }

    notifyChange()
  }

  // 开始拉扯
  function start(callback: (state: TugOfWarState) => void) {
    onStateChange = callback
    isRunning = true
    timeRemaining = TUG_CONFIG.totalTime
    personality = rollPersonality()
    pawPosition = Math.floor(Math.random() * itemCount)
    isCharging = false
    isLockdown = false
    isFrozen = false
    attractedPosition = null

    notifyChange()

    // 开始计时
    gameTimer = setInterval(() => {
      timeRemaining = Math.max(0, timeRemaining - 0.1)

      // 检查是否进入决胜期
      if (!isLockdown && timeRemaining <= TUG_CONFIG.lockdownTime) {
        isLockdown = true
        // 决胜期开始时立即加速移动
        if (moveTimer) clearTimeout(moveTimer)
        if (chargeTimer) clearTimeout(chargeTimer)
        isCharging = false
        scheduleNextMove()
      }

      // 检查是否进入定格期
      if (!isFrozen && timeRemaining <= TUG_CONFIG.freezeTime) {
        isFrozen = true
        // 停止移动
        if (moveTimer) clearTimeout(moveTimer)
        if (chargeTimer) clearTimeout(chargeTimer)
        isCharging = false
      }

      notifyChange()

      // 时间到
      if (timeRemaining <= 0) {
        stop()
      }
    }, 100)

    // 开始小猫自主移动
    scheduleNextMove()
  }

  // 停止拉扯
  function stop(): number {
    isRunning = false

    if (gameTimer) {
      clearInterval(gameTimer)
      gameTimer = null
    }
    if (moveTimer) {
      clearTimeout(moveTimer)
      moveTimer = null
    }
    if (chargeTimer) {
      clearTimeout(chargeTimer)
      chargeTimer = null
    }

    return pawPosition
  }

  // 重置
  function reset() {
    stop()
    pawPosition = 0
    isCharging = false
    isLockdown = false
    isFrozen = false
    timeRemaining = TUG_CONFIG.totalTime
    personality = 'normal'
    attractedPosition = null
  }

  return {
    get state() { return getState() },
    attractPaw,
    start,
    stop,
    reset
  }
}
