<script setup lang="ts">
interface Props {
  title?: string
}

defineProps<Props>()
</script>

<template>
  <div class="pixel-panel">
    <div v-if="title" class="panel-title">{{ title }}</div>
    <div class="panel-content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.pixel-panel {
  background: var(--bg-card);
  padding: 24px;
  border: 4px solid var(--text-secondary);
  position: relative;
  box-shadow:
    8px 8px 0 0 rgba(0, 0, 0, 0.3);
}

.pixel-panel::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.2) 50%,
    transparent 100%
  );
}

.panel-title {
  font-family: var(--font-pixel);
  font-size: 18px;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: var(--accent);
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--text-secondary);
}

.panel-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
