<script setup lang="ts">
interface Props {
  text: string
}

defineProps<Props>()
</script>

<template>
  <div class="speech-bubble">
    <span class="speech-text">{{ text }}</span>
    <div class="speech-tail"></div>
  </div>
</template>

<style scoped>
.speech-bubble {
  position: relative;
  background: var(--text-primary);
  color: var(--bg-primary);
  padding: 12px 24px;
  font-size: 20px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 2px;
  animation: speech-pop 0.3s ease-out;
}

@keyframes speech-pop {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.speech-tail {
  position: absolute;
  bottom: -12px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 12px solid transparent;
  border-right: 12px solid transparent;
  border-top: 12px solid var(--text-primary);
}

.speech-text {
  display: block;
}
</style>
