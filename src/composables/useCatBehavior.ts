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

export function useCatBehavior() {
  const currentState = ref<CatState>('idle')
  const currentPosition = ref<number | null>(null)
  const isAnimating = ref(false)

  // 生成小猫的行为序列
  function generateBehavior(
    targetPosition: number,
    totalItems: number,
    round: number
  ): CatDecision {
    const actions: CatAction[] = []

    // 基础正确率（随回合增加略微提高，但始终较低）
    const baseCorrectRate = Math.min(0.3 + round * 0.02, 0.5)
    const isCorrect = Math.random() < baseCorrectRate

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
    let finalChoice: number
    if (isCorrect) {
      finalChoice = targetPosition
    } else {
      // 随机选一个错误的
      do {
        finalChoice = Math.floor(Math.random() * totalItems)
      } while (finalChoice === targetPosition)
    }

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
