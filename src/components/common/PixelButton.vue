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
  font-weight: 700;
  padding: 12px 24px;
  background: var(--accent);
  color: #ffffff;
  border: none;
  cursor: pointer;
  position: relative;
  transition: transform 0.1s;
  text-transform: uppercase;
  letter-spacing: 2px;
  box-shadow:
    4px 0 0 0 var(--accent-dark),
    0 4px 0 0 var(--accent-dark),
    4px 4px 0 0 var(--accent-dark),
    8px 4px 0 0 #c25566,
    4px 8px 0 0 #c25566,
    8px 8px 0 0 #c25566;
}

.pixel-button:hover:not(:disabled) {
  background: var(--accent-light);
}

.pixel-button:active:not(:disabled) {
  transform: translate(4px, 4px);
  box-shadow:
    4px 0 0 0 var(--accent-dark),
    0 4px 0 0 var(--accent-dark),
    4px 4px 0 0 var(--accent-dark);
}

.pixel-button:disabled {
  background: var(--text-secondary);
  cursor: not-allowed;
  opacity: 0.6;
}

/* Variants */
.variant-secondary {
  background: #a8d8ea;
  color: #2d2d2d;
  box-shadow:
    4px 0 0 0 #7fc4d6,
    0 4px 0 0 #7fc4d6,
    4px 4px 0 0 #7fc4d6,
    8px 4px 0 0 #5aa8bd,
    4px 8px 0 0 #5aa8bd,
    8px 8px 0 0 #5aa8bd;
}

.variant-secondary:hover:not(:disabled) {
  background: #bee5f2;
}

.variant-secondary:active:not(:disabled) {
  box-shadow:
    4px 0 0 0 #7fc4d6,
    0 4px 0 0 #7fc4d6,
    4px 4px 0 0 #7fc4d6;
}

.variant-success {
  background: var(--success);
  color: #ffffff;
  box-shadow:
    4px 0 0 0 #5cb8ab,
    0 4px 0 0 #5cb8ab,
    4px 4px 0 0 #5cb8ab,
    8px 4px 0 0 #3d9990,
    4px 8px 0 0 #3d9990,
    8px 8px 0 0 #3d9990;
}

.variant-success:hover:not(:disabled) {
  background: #8fe3d5;
}

.variant-success:active:not(:disabled) {
  box-shadow:
    4px 0 0 0 #5cb8ab,
    0 4px 0 0 #5cb8ab,
    4px 4px 0 0 #5cb8ab;
}

/* Sizes */
.size-sm {
  font-size: 12px;
  padding: 8px 16px;
  box-shadow:
    2px 0 0 0 var(--accent-dark),
    0 2px 0 0 var(--accent-dark),
    2px 2px 0 0 var(--accent-dark),
    4px 2px 0 0 #c25566,
    2px 4px 0 0 #c25566,
    4px 4px 0 0 #c25566;
}

.size-sm:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow:
    2px 0 0 0 var(--accent-dark),
    0 2px 0 0 var(--accent-dark),
    2px 2px 0 0 var(--accent-dark);
}

.size-sm.variant-secondary {
  box-shadow:
    2px 0 0 0 #7fc4d6,
    0 2px 0 0 #7fc4d6,
    2px 2px 0 0 #7fc4d6,
    4px 2px 0 0 #5aa8bd,
    2px 4px 0 0 #5aa8bd,
    4px 4px 0 0 #5aa8bd;
}

.size-sm.variant-secondary:active:not(:disabled) {
  box-shadow:
    2px 0 0 0 #7fc4d6,
    0 2px 0 0 #7fc4d6,
    2px 2px 0 0 #7fc4d6;
}

.size-lg {
  font-size: 20px;
  padding: 16px 32px;
}
</style>
