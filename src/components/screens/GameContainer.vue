<script setup lang="ts">
import { useGameStore } from '@/stores/gameStore'
import CatModeGame from './CatModeGame.vue'
import BloggerModeGame from './BloggerModeGame.vue'

const gameStore = useGameStore()
</script>

<template>
  <CatModeGame v-if="gameStore.mode === 'cat'" />
  <BloggerModeGame v-else />
</template>
