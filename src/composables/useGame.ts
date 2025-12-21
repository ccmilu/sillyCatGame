import { ref } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { useScoreStore } from '@/stores/scoreStore'
import { getRandomItems, getRandomTarget } from '@/data/items'

export function useGame() {
  const gameStore = useGameStore()
  const scoreStore = useScoreStore()

  const isAnimating = ref(false)

  // 初始化回合
  function initRound() {
    const items = getRandomItems(gameStore.itemCount)
    const target = getRandomTarget(items)

    gameStore.setItems(items)
    gameStore.setTargetItem(target.id)
    gameStore.initRound()

    // 开始展示物品
    gameStore.setState('showing-items')

    // 2秒后博主说话
    setTimeout(() => {
      speak()
    }, 2000)
  }

  // 博主说出指令
  function speak() {
    gameStore.setState('speaking')

    // 1.5秒后开始盖住物品
    setTimeout(() => {
      coverItems()
    }, 1500)
  }

  // 盖住物品
  function coverItems() {
    gameStore.setState('covering')

    // 1秒后开始打乱
    setTimeout(() => {
      shuffleItems()
    }, 1000)
  }

  // 打乱物品位置
  async function shuffleItems() {
    gameStore.setState('shuffling')
    isAnimating.value = true

    const positions = [...gameStore.shuffledPositions]
    const shuffleCount = gameStore.shuffleCount

    // 执行多次打乱
    for (let i = 0; i < shuffleCount; i++) {
      await delay(300)

      // 随机交换两个位置
      const idx1 = Math.floor(Math.random() * positions.length)
      let idx2 = Math.floor(Math.random() * positions.length)
      while (idx2 === idx1) {
        idx2 = Math.floor(Math.random() * positions.length)
      }

      [positions[idx1], positions[idx2]] = [positions[idx2], positions[idx1]]
      gameStore.setShuffledPositions([...positions])
    }

    isAnimating.value = false

    // 打乱完成，进入选择阶段
    await delay(500)
    gameStore.setState('selecting')
  }

  // 选择物品
  function selectItem(position: number) {
    if (gameStore.state !== 'selecting') return

    gameStore.selectPosition(position)
    gameStore.setState('revealing')

    // 显示结果
    setTimeout(() => {
      showResult()
    }, 500)
  }

  // 显示结果
  function showResult() {
    const correct = gameStore.isCorrectSelection
    const result = scoreStore.recordResult(correct)

    gameStore.setState('rewarding')

    // 2秒后进入下一回合或结束
    setTimeout(() => {
      gameStore.nextRound()
      if (gameStore.screen === 'game') {
        initRound()
      }
    }, 2000)

    return result
  }

  return {
    isAnimating,
    initRound,
    speak,
    coverItems,
    shuffleItems,
    selectItem,
    showResult
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
