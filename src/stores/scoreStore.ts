import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useScoreStore = defineStore('score', () => {
  // 小鱼干数量
  const fishCount = ref(0)

  // 连击数
  const combo = ref(0)
  const maxCombo = ref(0)

  // 统计
  const totalCorrect = ref(0)
  const totalRounds = ref(0)

  // 连击倍率
  const comboMultiplier = computed(() => {
    if (combo.value >= 10) return 3.0
    if (combo.value >= 7) return 2.5
    if (combo.value >= 5) return 2.0
    if (combo.value >= 3) return 1.5
    return 1.0
  })

  // 连击等级
  const comboTier = computed<'normal' | 'good' | 'great' | 'amazing' | 'legendary'>(() => {
    if (combo.value >= 10) return 'legendary'
    if (combo.value >= 7) return 'amazing'
    if (combo.value >= 5) return 'great'
    if (combo.value >= 3) return 'good'
    return 'normal'
  })

  // 正确率
  const accuracy = computed(() => {
    if (totalRounds.value === 0) return 0
    return Math.round((totalCorrect.value / totalRounds.value) * 100)
  })

  // 答题结果
  function recordResult(correct: boolean) {
    totalRounds.value++

    if (correct) {
      totalCorrect.value++
      combo.value++
      maxCombo.value = Math.max(maxCombo.value, combo.value)

      // 计算奖励
      const baseReward = 1
      const reward = Math.floor(baseReward * comboMultiplier.value)
      fishCount.value += reward

      return {
        correct: true,
        reward,
        combo: combo.value,
        multiplier: comboMultiplier.value,
        tier: comboTier.value
      }
    } else {
      const lostCombo = combo.value
      combo.value = 0

      return {
        correct: false,
        reward: 0,
        lostCombo,
        tier: 'fail' as const
      }
    }
  }

  // 重置（新游戏）
  function reset() {
    fishCount.value = 0
    combo.value = 0
    maxCombo.value = 0
    totalCorrect.value = 0
    totalRounds.value = 0
  }

  return {
    fishCount,
    combo,
    maxCombo,
    totalCorrect,
    totalRounds,
    comboMultiplier,
    comboTier,
    accuracy,
    recordResult,
    reset
  }
})
