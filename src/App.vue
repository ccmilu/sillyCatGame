<script setup lang="ts">
import MainMenu from './components/screens/MainMenu.vue'
import ModeSelect from './components/screens/ModeSelect.vue'
import GameContainer from './components/screens/GameContainer.vue'
import ResultScreen from './components/screens/ResultScreen.vue'
import FeedbackScreen from './components/screens/FeedbackScreen.vue'
import { useGameStore } from './stores/gameStore'

const gameStore = useGameStore()
</script>

<template>
  <div class="app pixel-container">
    <MainMenu v-if="gameStore.screen === 'menu'" />
    <ModeSelect v-else-if="gameStore.screen === 'mode-select'" />
    <GameContainer v-else-if="gameStore.screen === 'game'" />
    <ResultScreen v-else-if="gameStore.screen === 'result'" />
    <FeedbackScreen v-else-if="gameStore.screen === 'feedback'" />
  </div>
</template>

<style scoped>
.app {
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: var(--bg-primary);
}
</style>
