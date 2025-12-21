<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { getSpriteByEmoji } from '@/config/sprites'

const props = defineProps<{
  emoji: string    // 当前状态的 emoji，用于查找对应精灵图
  size?: number    // 尺寸（像素），默认 64
  alt?: string     // 图片描述
}>()

const emit = defineEmits<{
  (e: 'sprite-loaded', loaded: boolean): void
}>()

const imageLoaded = ref(false)
const imageError = ref(false)
const currentSrc = ref('')

const sizeStyle = computed(() => {
  const s = props.size || 64
  return {
    width: `${s}px`,
    height: `${s}px`,
    fontSize: `${s}px`,
    lineHeight: `${s}px`
  }
})

// 根据 emoji 获取精灵图配置
const spriteConfig = computed(() => {
  return getSpriteByEmoji(props.emoji)
})

// 加载图片
function loadImage(src: string) {
  imageLoaded.value = false
  imageError.value = false
  currentSrc.value = src

  const img = new Image()
  img.onload = () => {
    if (currentSrc.value === src) {
      imageLoaded.value = true
      imageError.value = false
      emit('sprite-loaded', true)
    }
  }
  img.onerror = () => {
    if (currentSrc.value === src) {
      imageError.value = true
      imageLoaded.value = false
      emit('sprite-loaded', false)
    }
  }
  img.src = src
}

// 监听 emoji 变化，加载对应精灵图
watch(
  () => props.emoji,
  () => {
    if (spriteConfig.value) {
      loadImage(spriteConfig.value.src)
    } else {
      imageError.value = true
      emit('sprite-loaded', false)
    }
  },
  { immediate: true }
)

// 显示的内容
const showImage = computed(() => imageLoaded.value && !imageError.value && spriteConfig.value)
const displayEmoji = computed(() => props.emoji)

// 暴露给父组件
defineExpose({
  isUsingSprite: computed(() => showImage.value)
})
</script>

<template>
  <span class="pixel-sprite" :style="sizeStyle">
    <img
      v-if="showImage"
      :src="spriteConfig!.src"
      :alt="alt || emoji"
      class="sprite-image"
    />
    <span v-else class="sprite-emoji">{{ displayEmoji }}</span>
  </span>
</template>

<style scoped>
.pixel-sprite {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sprite-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.sprite-emoji {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
</style>
