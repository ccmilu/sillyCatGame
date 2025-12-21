<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'secondary' | 'success'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false
})
</script>

<template>
  <button
    class="pixel-button"
    :class="[`variant-${variant}`, `size-${size}`]"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<style scoped>
.pixel-button {
  font-family: var(--font-pixel);
  font-size: 16px;
  padding: 12px 24px;
  background: var(--accent);
  color: var(--text-primary);
  border: none;
  cursor: pointer;
  position: relative;
  transition: transform 0.1s;
  text-transform: uppercase;
  letter-spacing: 2px;
  box-shadow:
    4px 0 0 0 #b8344d,
    0 4px 0 0 #b8344d,
    4px 4px 0 0 #b8344d,
    8px 4px 0 0 #8a2538,
    4px 8px 0 0 #8a2538,
    8px 8px 0 0 #8a2538;
}

.pixel-button:hover:not(:disabled) {
  background: var(--accent-light);
}

.pixel-button:active:not(:disabled) {
  transform: translate(4px, 4px);
  box-shadow:
    4px 0 0 0 #b8344d,
    0 4px 0 0 #b8344d,
    4px 4px 0 0 #b8344d;
}

.pixel-button:disabled {
  background: var(--text-secondary);
  cursor: not-allowed;
  opacity: 0.6;
}

/* Variants */
.variant-secondary {
  background: var(--bg-card);
  box-shadow:
    4px 0 0 0 #0a2540,
    0 4px 0 0 #0a2540,
    4px 4px 0 0 #0a2540,
    8px 4px 0 0 #061a2e,
    4px 8px 0 0 #061a2e,
    8px 8px 0 0 #061a2e;
}

.variant-secondary:hover:not(:disabled) {
  background: #1a4670;
}

.variant-success {
  background: var(--success);
  box-shadow:
    4px 0 0 0 #3ba89f,
    0 4px 0 0 #3ba89f,
    4px 4px 0 0 #3ba89f,
    8px 4px 0 0 #2a7a73,
    4px 8px 0 0 #2a7a73,
    8px 8px 0 0 #2a7a73;
}

.variant-success:hover:not(:disabled) {
  background: #5ed9d0;
}

/* Sizes */
.size-sm {
  font-size: 12px;
  padding: 8px 16px;
  box-shadow:
    2px 0 0 0 #b8344d,
    0 2px 0 0 #b8344d,
    2px 2px 0 0 #b8344d,
    4px 2px 0 0 #8a2538,
    2px 4px 0 0 #8a2538,
    4px 4px 0 0 #8a2538;
}

.size-sm:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow:
    2px 0 0 0 #b8344d,
    0 2px 0 0 #b8344d,
    2px 2px 0 0 #b8344d;
}

.size-lg {
  font-size: 20px;
  padding: 16px 32px;
}
</style>
