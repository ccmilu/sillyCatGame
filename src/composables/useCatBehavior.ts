import { ref, computed } from 'vue'
import type { CatState } from '@/types/game'

// ============================================
// 🎮 游戏配置参数（统一管理，方便调整）
// ============================================

// --- 原版模式：小猫行为配置，已经弃用 ---
export const BEHAVIOR_CONFIG = {
  // 随机不听话概率（忽略暗示）
  disobeyChance: 0.15,
  // 点击加成权重倍数
  clickWeightMultiplier: 2,
  // 基础正确率 = min(baseRate + round * ratePerRound, maxRate)
  baseCorrectRate: 0.3,
  correctRatePerRound: 0.02,
  maxCorrectRate: 0.5,

  // 思考阶段
  thinkDurationBase: 800,
  thinkDurationRandom: 500,

  // 看博主
  lookChance: 0.6,
  lookDurationBase: 500,
  lookDurationRandom: 300,

  // 犹豫阶段
  maxHesitateCount: 3,  // 0 到 maxHesitateCount-1 次犹豫
  hesitateDurationBase: 400,
  hesitateDurationRandom: 300,
  retractDuration: 300,
  lookAgainChance: 0.4,
  lookAgainDuration: 400,

  // 最终选择
  reachDuration: 500,
  finalDuration: 300,
}

// --- 博主模式：拉扯玩法配置 ---
//
// 【玩法说明】
// 玩家通过点击物品来"吸引"小猫的爪子，小猫会自动在物品间游走。
// 玩家需要不断点击正确的物品，和小猫进行"拉扯"，最终定格时爪子在哪就选哪个。
//
export const TUG_CONFIG = {
  // ===== 时间设置 =====
  totalTime: 7,            // 总时间（秒）- 整个拉扯阶段的持续时间
  lockdownTime: 3,         // 决胜期（秒）- 最后N秒小猫会加速移动，更难控制
  freezeTime: 0.5,         // 定格期（秒）- 最后N秒爪子停止移动，等待结果

  // ===== 小猫自动移动 =====
  // 小猫会自动在物品间跳动，间隔时间在这个范围内随机
  moveInterval: [100, 800] as [number, number],         // 普通阶段：0.8-1.2秒跳一次
  lockdownMoveInterval: [50, 150] as [number, number],  // 决胜期：0.15-0.3秒跳一次（疯狂加速！）

  // ===== 蓄力动画 =====
  // 小猫跳走前会有一个短暂的"蓄力"动画（抖动），给玩家反应时间
  chargeTime: 200,         // 普通阶段：蓄力0.2秒后跳走
  lockdownChargeTime: 80,  // 决胜期：蓄力0.08秒后跳走（几乎没有预警）

  // ===== 吸引机制 =====
  // 玩家点击物品时，小猫爪子会被"吸引"到该位置
  // attractResistChance: 当小猫已经在被吸引的位置时，下次移动有多大概率"抵抗"不走
  // 值越大 = 点击后小猫越容易留在原地，玩家越轻松
  attractResistChance: 0.1,  // 10%概率抵抗（很低，小猫很难留住）
  clickCooldown: 100,        // 点击冷却（毫秒）- 防止无限连点，100ms=每秒最多点10次

  // ===== 错误偏向 =====
  // 小猫天生喜欢跑向错误的物品，这个值越高游戏越难
  wrongBias: 0.95,  // 95%概率跳向错误物品（只有5%概率自己跳到正确的）

  // ===== 动态吸引时间 =====
  // 核心机制：玩家点击后，爪子会被"吸引"一段时间，这段时间内小猫不会主动跳走
  // 但是！点击越快，吸引时间越短，防止玩家无脑狂点就能赢
  // CPS = Clicks Per Second（每秒点击次数）
  attractByFrequency: [
    { minCPS: 0, duration: 450 },   // 慢速点击（0-2次/秒）：吸引0.45秒
    { minCPS: 2, duration: 390 },   // 正常点击（2-4次/秒）：吸引0.39秒
    { minCPS: 4, duration: 200 },   // 快速点击（4-5次/秒）：吸引0.2秒
    { minCPS: 5, duration: 120 },   // 很快点击（5-6次/秒）：吸引0.12秒
    { minCPS: 6, duration: 80 },    // 狂点（6-7次/秒）：吸引0.08秒
    { minCPS: 7, duration: 40 },    // 极限狂点（7+次/秒）：吸引0.04秒（几乎没用）
  ],
  // frequencyWindow: 用多长时间的点击记录来计算点击频率
  // 例如800ms，就是看最近0.8秒内点了几次来算CPS
  frequencyWindow: 1000,

  // ===== 小猫性格系统 =====
  // 每局游戏开始时，小猫会随机获得一个性格，影响行为模式
  personalityChance: {
    playful: 0.45,   // 40%概率是调皮猫 - 你点哪它故意跑开
    stubborn: 0.59,  // 50%概率是固执猫 - 更难被吸引走，喜欢待在原地
    // normal: 10%  // 剩余10%是普通猫 - 没有特殊行为
  },

  // ===== 调皮猫专属 =====
  // 调皮猫被点击时，有概率故意跑到其他位置（而不是被吸引过来）
  playfulRunAwayChance: 0.8,  // 50%概率故意跑开

  // ===== 性格对抵抗概率的影响 =====
  // 这是 attractResistChance 的乘数，用来调整不同性格的抵抗表现
  // 基础抵抗概率 × 乘数 = 实际抵抗概率
  //
  // 举例：基础抵抗概率是0.1（10%）
  // - 固执猫：0.1 × 0.5 = 0.05（5%）- 更难留住，因为它本来就不想动
  // - 调皮猫：0.1 × 0.3 = 0.03（3%）- 最难留住，因为它就是想跑
  //
  // 注意：乘数越小 = 越难留住（抵抗概率越低）
  personalityResistMultiplier: {
    stubborn: 0.5,  // 固执猫的抵抗乘数
    playful: 0.3,   // 调皮猫的抵抗乘数
  },
}

// ============================================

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
      // 一定概率完全随机（小猫不听话）
      if (Math.random() < BEHAVIOR_CONFIG.disobeyChance) {
        finalChoice = Math.floor(Math.random() * totalItems)
        isCorrect = finalChoice === targetPosition
      } else {
        // 计算每个位置的权重
        const weights = hintCounts.map((count) => {
          // 基础权重
          let weight = 1
          // 点击加成：点击越多权重越高
          weight += count * BEHAVIOR_CONFIG.clickWeightMultiplier
          return weight
        })

        finalChoice = weightedRandom(weights)
        isCorrect = finalChoice === targetPosition
      }
    } else {
      // 无暗示时，使用原来的随机逻辑
      const baseCorrectRate = Math.min(
        BEHAVIOR_CONFIG.baseCorrectRate + round * BEHAVIOR_CONFIG.correctRatePerRound,
        BEHAVIOR_CONFIG.maxCorrectRate
      )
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
      duration: BEHAVIOR_CONFIG.thinkDurationBase + Math.random() * BEHAVIOR_CONFIG.thinkDurationRandom
    })

    // 2. 可能看看博主（察言观色）
    if (Math.random() < BEHAVIOR_CONFIG.lookChance) {
      actions.push({
        type: 'look',
        duration: BEHAVIOR_CONFIG.lookDurationBase + Math.random() * BEHAVIOR_CONFIG.lookDurationRandom
      })
    }

    // 3. 犹豫/试探阶段 - 可能会伸出爪子又缩回
    const hesitateCount = Math.floor(Math.random() * BEHAVIOR_CONFIG.maxHesitateCount) // 0 到 maxHesitateCount-1 次犹豫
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
        duration: BEHAVIOR_CONFIG.hesitateDurationBase + Math.random() * BEHAVIOR_CONFIG.hesitateDurationRandom
      })

      actions.push({
        type: 'retract',
        duration: BEHAVIOR_CONFIG.retractDuration
      })

      // 可能再看看博主
      if (Math.random() < BEHAVIOR_CONFIG.lookAgainChance) {
        actions.push({
          type: 'look',
          duration: BEHAVIOR_CONFIG.lookAgainDuration
        })
      }
    }

    // 4. 最终选择
    actions.push({
      type: 'reach',
      targetPosition: finalChoice,
      duration: BEHAVIOR_CONFIG.reachDuration
    })

    actions.push({
      type: 'final',
      targetPosition: finalChoice,
      duration: BEHAVIOR_CONFIG.finalDuration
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

export function useTugOfWar(itemCount: number, targetPosition?: number): TugOfWarController {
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
  let attractTimer: ReturnType<typeof setTimeout> | null = null

  // 状态回调
  let onStateChange: ((state: TugOfWarState) => void) | null = null

  // 吸引位置（玩家点击的位置）
  let attractedPosition: number | null = null
  let isAttracted = false  // 是否在吸引期间

  // 点击时间记录（用于计算频率）
  const clickHistory: number[] = []

  // 上次点击时间
  let lastClickTime = 0

  // 是否正在运行
  let isRunning = false

  // 随机小猫性格
  function rollPersonality(): CatPersonality {
    const roll = Math.random()
    const { playful, stubborn } = TUG_CONFIG.personalityChance
    if (roll < playful) return 'playful'
    if (roll < playful + stubborn) return 'stubborn'
    return 'normal'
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

  // 计算当前点击频率（每秒点击次数）
  function calculateClickFrequency(): number {
    const now = Date.now()
    const windowStart = now - TUG_CONFIG.frequencyWindow

    // 清理过期的点击记录
    while (clickHistory.length > 0 && clickHistory[0] < windowStart) {
      clickHistory.shift()
    }

    // 计算频率：点击次数 / 时间窗口（秒）
    if (clickHistory.length === 0) return 0
    return clickHistory.length / (TUG_CONFIG.frequencyWindow / 1000)
  }

  // 根据频率获取吸引时间
  function getAttractDuration(): number {
    const cps = calculateClickFrequency()
    const configs = TUG_CONFIG.attractByFrequency

    // 从高频率到低频率查找匹配的配置
    for (let i = configs.length - 1; i >= 0; i--) {
      if (cps >= configs[i].minCPS) {
        return configs[i].duration
      }
    }
    return configs[0].duration
  }

  // 随机获取下一个位置（偏向错误物品）
  function getRandomPosition(exclude?: number): number {
    // 如果在吸引期间，有小概率留在吸引位置
    if (isAttracted && attractedPosition !== null && pawPosition === attractedPosition) {
      let resistChance = TUG_CONFIG.attractResistChance
      if (personality === 'stubborn') resistChance *= TUG_CONFIG.personalityResistMultiplier.stubborn
      if (personality === 'playful') resistChance *= TUG_CONFIG.personalityResistMultiplier.playful

      if (Math.random() < resistChance) {
        return pawPosition  // 留在原地
      }
    }

    // 偏向选择错误物品
    if (targetPosition !== undefined && Math.random() < TUG_CONFIG.wrongBias) {
      // 85% 概率选择非目标位置
      const wrongPositions = []
      for (let i = 0; i < itemCount; i++) {
        if (i !== targetPosition && i !== exclude) {
          wrongPositions.push(i)
        }
      }
      if (wrongPositions.length > 0) {
        return wrongPositions[Math.floor(Math.random() * wrongPositions.length)]
      }
    }

    // 否则随机选择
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

    // 记录点击时间（用于计算频率）
    clickHistory.push(now)

    // 清除当前的蓄力和之前的吸引计时器
    if (chargeTimer) {
      clearTimeout(chargeTimer)
      isCharging = false
    }
    if (attractTimer) {
      clearTimeout(attractTimer)
    }

    // 记录吸引位置
    attractedPosition = position

    // 调皮猫：一定概率跑到其他位置
    if (personality === 'playful' && Math.random() < TUG_CONFIG.playfulRunAwayChance) {
      pawPosition = getRandomPosition(position)
    } else {
      pawPosition = position
    }

    isAttracted = true
    notifyChange()

    // 根据点击频率动态计算吸引时间
    const duration = getAttractDuration()

    // 吸引效果结束后标记
    attractTimer = setTimeout(() => {
      isAttracted = false
      attractedPosition = null
    }, duration)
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
    isAttracted = false
    attractedPosition = null
    clickHistory.length = 0  // 清空点击历史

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
    if (attractTimer) {
      clearTimeout(attractTimer)
      attractTimer = null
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
    isAttracted = false
    timeRemaining = TUG_CONFIG.totalTime
    personality = 'normal'
    attractedPosition = null
    clickHistory.length = 0
  }

  return {
    get state() { return getState() },
    attractPaw,
    start,
    stop,
    reset
  }
}
