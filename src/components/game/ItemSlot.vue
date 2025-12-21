<script setup lang="ts">
import { inject } from 'vue'
import type { Item } from '@/types/game'
import PixelSprite from '../common/PixelSprite.vue'

interface Props {
  item: Item
  position: number
  covered: boolean
  selectable: boolean
  selected: boolean
  revealed: boolean
  isTarget: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  select: [position: number]
}>()

// 获取察言观色功能
const expressionHint = inject<{
  handleMouseEnter: (position: number) => void
  handleMouseLeave: () => void
  handleTouch: (position: number) => void
}>('expressionHint')

function handleClick() {
  if (props.selectable && !props.revealed) {
    emit('select', props.position)
  }
}

function handleMouseEnter() {
  if (props.selectable && !props.revealed && expressionHint) {
    expressionHint.handleMouseEnter(props.position)
  }
}

function handleMouseLeave() {
  if (expressionHint) {
    expressionHint.handleMouseLeave()
  }
}

function handleTouchStart() {
  if (props.selectable && !props.revealed && expressionHint) {
    expressionHint.handleTouch(props.position)
  }
}
</script>

<template>
  <div
    class="item-slot"
    :class="{
      'is-covered': covered && !revealed,
      'is-selectable': selectable,
      'is-selected': selected,
      'is-revealed': revealed,
      'is-target': isTarget,
      'is-wrong': revealed && selected && !isTarget
    }"
    @click="handleClick"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
    @touchstart.passive="handleTouchStart"
  >
    <div class="item-content">
      <span class="item-emoji">{{ item.emoji }}</span>
    </div>

    <div v-if="covered && !revealed" class="cover">
      <PixelSprite emoji="🥣" :size="48" alt="碗" />
    </div>

    <div v-if="selected" class="selection-indicator">
      <PixelSprite emoji="🐾" :size="24" alt="猫爪" />
    </div>
  </div>
</template>

<style scoped>
.item-slot {
  width: 80px;
  height: 80px;
  background: var(--bg-card);
  border: 4px solid var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: default;
  transition: transform 0.3s, box-shadow 0.3s, border-color 0.3s;
}

.item-slot.is-selectable {
  cursor: pointer;
}

.item-slot.is-selectable:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 0 0 rgba(0, 0, 0, 0.3);
  border-color: var(--accent);
}

.item-slot.is-selected {
  border-color: var(--warning);
  box-shadow: 0 0 0 4px var(--warning);
}

.item-slot.is-target.is-revealed {
  border-color: var(--success);
  box-shadow: 0 0 0 4px var(--success);
  animation: correct-pulse 0.5s ease-out;
}

@keyframes correct-pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

.item-slot.is-wrong {
  border-color: var(--accent);
  box-shadow: 0 0 0 4px var(--accent);
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8px); }
  75% { transform: translateX(8px); }
}

.item-content {
  font-size: 40px;
  transition: opacity 0.3s;
}

.item-slot.is-covered:not(.is-revealed) .item-content {
  opacity: 0;
}

.cover {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  animation: cover-drop 0.3s ease-out;
}

@keyframes cover-drop {
  0% {
    transform: translateY(-20px);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

.selection-indicator {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  animation: paw-bounce 0.5s ease-out;
}

@keyframes paw-bounce {
  0% {
    transform: translateX(-50%) translateY(-20px);
    opacity: 0;
  }
  50% {
    transform: translateX(-50%) translateY(5px);
  }
  100% {
    transform: translateX(-50%) translateY(0);
    opacity: 1;
  }
}

@media (max-width: 480px) {
  .item-slot {
    width: 64px;
    height: 64px;
  }

  .item-content {
    font-size: 32px;
  }
}
</style>
