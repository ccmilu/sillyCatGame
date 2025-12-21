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
