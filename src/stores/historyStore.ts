import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameMode } from '@/types/game'

interface ModeHistory {
  totalFish: number
  maxCombo: number
  gamesPlayed: number
  totalCorrect: number
  totalRounds: number
}

interface GameHistory {
  catMode: ModeHistory
  bloggerMode: ModeHistory
}

const STORAGE_KEY = 'cat-grab-game-history'

function getDefaultHistory(): GameHistory {
  return {
    catMode: {
      totalFish: 0,
      maxCombo: 0,
      gamesPlayed: 0,
      totalCorrect: 0,
      totalRounds: 0
    },
    bloggerMode: {
      totalFish: 0,
      maxCombo: 0,
      gamesPlayed: 0,
      totalCorrect: 0,
      totalRounds: 0
    }
  }
}

function loadHistory(): GameHistory {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.warn('Failed to load game history:', e)
  }
  return getDefaultHistory()
}

function saveHistory(history: GameHistory) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
  } catch (e) {
    console.warn('Failed to save game history:', e)
  }
}

export const useHistoryStore = defineStore('history', () => {
  const history = ref<GameHistory>(loadHistory())

  // 获取指定模式的历史
  function getModeHistory(mode: GameMode): ModeHistory {
    return mode === 'cat' ? history.value.catMode : history.value.bloggerMode
  }

  // 记录游戏结果
  function recordGameResult(
    mode: GameMode,
    fishEarned: number,
    maxCombo: number,
    correctCount: number,
    totalRounds: number
  ) {
    const modeHistory = mode === 'cat' ? history.value.catMode : history.value.bloggerMode

    modeHistory.totalFish += fishEarned
    modeHistory.maxCombo = Math.max(modeHistory.maxCombo, maxCombo)
    modeHistory.gamesPlayed++
    modeHistory.totalCorrect += correctCount
    modeHistory.totalRounds += totalRounds

    saveHistory(history.value)
  }

  // 计算正确率
  const catModeAccuracy = computed(() => {
    const h = history.value.catMode
    if (h.totalRounds === 0) return 0
    return Math.round((h.totalCorrect / h.totalRounds) * 100)
  })

  const bloggerModeAccuracy = computed(() => {
    const h = history.value.bloggerMode
    if (h.totalRounds === 0) return 0
    return Math.round((h.totalCorrect / h.totalRounds) * 100)
  })

  // 重置历史
  function resetHistory() {
    history.value = getDefaultHistory()
    saveHistory(history.value)
  }

  return {
    history,
    getModeHistory,
    recordGameResult,
    catModeAccuracy,
    bloggerModeAccuracy,
    resetHistory
  }
})
