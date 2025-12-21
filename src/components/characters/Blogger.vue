<script setup lang="ts">
import { ref, computed } from 'vue'
import PixelSprite from '../common/PixelSprite.vue'

interface Props {
  emoji: string
  isHinting?: boolean
  intensity?: number
}

const props = withDefaults(defineProps<Props>(), {
  isHinting: false,
  intensity: 0
})

// 是否使用了精灵图（如果是则隐藏衣服emoji）
const usingSpriteImage = ref(false)

function handleSpriteLoaded(loaded: boolean) {
  usingSpriteImage.value = loaded
}

// 根据表情强度调整样式
const animationClass = computed(() => {
  if (!props.isHinting) return ''
  if (props.intensity > 0.7) return 'animate-strong'
  if (props.intensity > 0.4) return 'animate-medium'
  return 'animate-subtle'
})
</script>

<template>
  <div class="blogger" :class="{ 'is-hinting': isHinting }">
    <div class="blogger-body">
      <!-- 头部/表情 -->
      <div class="blogger-head" :class="animationClass">
        <PixelSprite :emoji="emoji" :size="64" alt="博主表情" @sprite-loaded="handleSpriteLoaded" />
      </div>

      <!-- 身体（仅在使用emoji时显示） -->
      <div v-if="!usingSpriteImage" class="blogger-torso">
        <span class="torso-emoji">👕</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.blogger {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.blogger-body {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.blogger-head {
  transition: transform 0.2s;
  position: relative;
}

.blogger-torso {
  font-size: 48px;
  margin-top: -16px;
}

/* 表情动画 */
.animate-subtle {
  animation: subtle-hint 0.5s ease-in-out;
}

.animate-medium {
  animation: medium-hint 0.5s ease-in-out;
}

.animate-strong {
  animation: strong-hint 0.5s ease-in-out;
}

@keyframes subtle-hint {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

@keyframes medium-hint {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

@keyframes strong-hint {
  0%, 100% { transform: scale(1); }
  25% { transform: scale(1.08) rotate(-2deg); }
  75% { transform: scale(1.08) rotate(2deg); }
}

.is-hinting .blogger-head {
  filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.3));
}

@media (max-width: 480px) {
  .blogger-head {
    font-size: 48px;
  }

  .blogger-torso {
    font-size: 36px;
    margin-top: -12px;
  }
}
</style>
