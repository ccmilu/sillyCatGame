<script setup lang="ts">
import { computed } from 'vue'
import ItemSlot from './ItemSlot.vue'
import { useGameStore } from '@/stores/gameStore'
import { useGame } from '@/composables/useGame'

const gameStore = useGameStore()
const { selectItem } = useGame()

// 根据打乱后的位置排列物品
const displayItems = computed(() => {
  const items = gameStore.items
  const positions = gameStore.shuffledPositions

  return positions.map((originalIndex, displayPosition) => ({
    item: items[originalIndex],
    displayPosition
  }))
})

const isCovered = computed(() => {
  return ['covering', 'shuffling', 'selecting', 'revealing', 'rewarding'].includes(gameStore.state)
})

const isSelecting = computed(() => gameStore.state === 'selecting')
const isRevealing = computed(() => ['revealing', 'rewarding'].includes(gameStore.state))

function handleSelect(position: number) {
  if (isSelecting.value) {
    selectItem(position)
  }
}
</script>

<template>
  <div class="game-stage">
    <div class="items-row" :class="{ 'is-shuffling': gameStore.state === 'shuffling' }">
      <ItemSlot
        v-for="{ item, displayPosition } in displayItems"
        :key="item.id"
        :item="item"
        :position="displayPosition"
        :covered="isCovered"
        :selectable="isSelecting"
        :selected="gameStore.selectedPosition === displayPosition"
        :revealed="isRevealing"
        :is-target="isRevealing && gameStore.targetPosition === displayPosition"
        @select="handleSelect(displayPosition)"
      />
    </div>

    <!-- 结果提示 -->
    <div v-if="gameStore.state === 'rewarding'" class="result-hint">
      <template v-if="gameStore.isCorrectSelection">
        <span class="result-emoji">🎉</span>
        <span class="result-text success">真棒!</span>
      </template>
      <template v-else>
        <span class="result-emoji">😅</span>
        <span class="result-text fail">蒙错了~</span>
      </template>
    </div>

    <!-- 状态提示 -->
    <div class="state-hint">
      <template v-if="gameStore.state === 'showing-items'">
        <span>记住物品的位置...</span>
      </template>
      <template v-else-if="gameStore.state === 'shuffling'">
        <span>正在打乱...</span>
      </template>
      <template v-else-if="gameStore.state === 'selecting'">
        <span>选择正确的物品!</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.game-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding: 24px;
}

.items-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.items-row.is-shuffling {
  pointer-events: none;
}

.result-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  animation: result-pop 0.5s ease-out;
}

@keyframes result-pop {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.result-emoji {
  font-size: 48px;
}

.result-text {
  font-size: 24px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 4px;
}

.result-text.success {
  color: var(--success);
}

.result-text.fail {
  color: var(--accent);
}

.state-hint {
  font-size: 14px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 2px;
  min-height: 20px;
}
</style>
