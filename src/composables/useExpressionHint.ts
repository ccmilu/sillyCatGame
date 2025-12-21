import { ref, computed, readonly } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import type { BloggerExpression } from '@/types/game'

export interface ExpressionState {
  type: BloggerExpression
  intensity: number // 0-1, 表情强度
}

export function useExpressionHint() {
  const gameStore = useGameStore()

  // 当前悬停/点击的位置
  const hoverPosition = ref<number | null>(null)
  const touchPosition = ref<number | null>(null)

  // 是否正在显示提示
  const isHinting = ref(false)

  // 当前表情状态
  const expression = computed<ExpressionState>(() => {
    const activePosition = hoverPosition.value ?? touchPosition.value

    if (activePosition === null || gameStore.state !== 'selecting') {
      return { type: 'neutral', intensity: 0 }
    }

    const isCorrect = activePosition === gameStore.targetPosition

    // 根据回合数调整提示明显程度（回合越多，提示越不明显）
    const round = gameStore.currentRound
    let hintStrength: number

    if (round <= 3) {
      hintStrength = 0.9  // 前3回合提示很明显
    } else if (round <= 6) {
      hintStrength = 0.7  // 4-6回合提示较明显
    } else {
      hintStrength = 0.5  // 后面回合提示较微妙
    }

    // 增加一些随机性，模拟博主也在"演戏"
    const randomFactor = Math.random() * 0.15 - 0.075
    const finalIntensity = Math.max(0.3, Math.min(1, hintStrength + randomFactor))

    if (isCorrect) {
      return { type: 'happy', intensity: finalIntensity }
    } else {
      return { type: 'worried', intensity: finalIntensity }
    }
  })

  // 表情对应的emoji
  const expressionEmoji = computed(() => {
    const { type, intensity } = expression.value

    if (type === 'neutral' || intensity < 0.3) {
      return '😐'
    }

    switch (type) {
      case 'happy':
        return intensity > 0.7 ? '😊' : '🙂'
      case 'worried':
        return intensity > 0.7 ? '😰' : '😟'
      case 'excited':
        return '😄'
      case 'disappointed':
        return '😞'
      default:
        return '😐'
    }
  })

  // PC端: 鼠标悬停检测
  function handleMouseEnter(position: number) {
    if (gameStore.state !== 'selecting') return
    hoverPosition.value = position
    isHinting.value = true
  }

  function handleMouseLeave() {
    hoverPosition.value = null
    isHinting.value = false
  }

  // 移动端: 点击/触摸检测
  function handleTouch(position: number) {
    if (gameStore.state !== 'selecting') return

    touchPosition.value = position
    isHinting.value = true

    // 表情显示一段时间后消失
    setTimeout(() => {
      touchPosition.value = null
      isHinting.value = false
    }, 1000)
  }

  // 重置状态
  function reset() {
    hoverPosition.value = null
    touchPosition.value = null
    isHinting.value = false
  }

  return {
    expression: readonly(expression),
    expressionEmoji: readonly(expressionEmoji),
    hoverPosition: readonly(hoverPosition),
    isHinting: readonly(isHinting),
    handleMouseEnter,
    handleMouseLeave,
    handleTouch,
    reset
  }
}
