<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const props = defineProps<{
  src: string      // 图片路径，如 /sprites/cat.png
  emoji: string    // 备用 emoji
  size?: number    // 尺寸（像素），默认 64
  alt?: string     // 图片描述
}>()

const imageLoaded = ref(false)
const imageError = ref(false)

const sizeStyle = computed(() => {
  const s = props.size || 64
  return {
    width: `${s}px`,
    height: `${s}px`,
    fontSize: `${s}px`,
    lineHeight: `${s}px`
  }
})

function handleLoad() {
  imageLoaded.value = true
  imageError.value = false
}

function handleError() {
  imageError.value = true
  imageLoaded.value = false
}

// 尝试预加载图片检测是否存在
onMounted(() => {
  const img = new Image()
  img.onload = handleLoad
  img.onerror = handleError
  img.src = props.src
})
</script>

<template>
  <span class="pixel-sprite" :style="sizeStyle">
    <img
      v-if="imageLoaded && !imageError"
      :src="src"
      :alt="alt || emoji"
      class="sprite-image"
    />
    <span v-else class="sprite-emoji">{{ emoji }}</span>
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
